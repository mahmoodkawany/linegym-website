import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { read, write } from "./db";

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, l: number) => Promise<Buffer>;
const COOKIE = "linegym_session";
const DAYS = 14;
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((x) => Buffer.from(x, "hex"));
  return timingSafeEqual(await scrypt(password, salt, 64), hash);
}

export const hasAdmin = () => read((d) => !!d.prepare("SELECT 1 FROM admins LIMIT 1").get());

/** على الإنترنت يُطلب هذا الرمز لإنشاء حساب المدير، حتى لا يسبقك إليه أحد */
export const needsSetupCode = () => !!(process.env.SETUP_CODE || process.env.VERCEL);
export function setupCodeOk(code: string) {
  if (!needsSetupCode()) return true;
  const want = process.env.SETUP_CODE;
  return !!want && timingSafeEqual(Buffer.from(sha(code)), Buffer.from(sha(want)));
}

export async function startSession(adminId: number) {
  const token = randomBytes(32).toString("hex");
  const expires = Date.now() + DAYS * 864e5;
  await write((d) => {
    d.prepare("DELETE FROM sessions WHERE expires < ?").run(Date.now());
    d.prepare("INSERT INTO sessions (token, admin_id, expires) VALUES (?, ?, ?)").run(sha(token), adminId, expires);
  });
  const https = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await write((d) => d.prepare("DELETE FROM sessions WHERE token = ?").run(sha(t)));
  jar.delete(COOKIE);
}

export const currentAdmin = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const r = await read(
    (d) =>
      d
        .prepare("SELECT a.id, a.username FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ? AND s.expires > ?")
        .get(sha(t), Date.now()) as { id: number; username: string } | undefined,
  );
  return r ? { ...r } : null;
});

/** تُستدعى في كل صفحة وكل عملية داخل لوحة التحكم */
export async function requireAdmin() {
  return (await currentAdmin()) ?? redirect("/admin/login");
}

// حد بسيط للمحاولات المتكررة (في الذاكرة)
const hits = new Map<string, number[]>();
export async function tooMany(action: string, limit: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = `${action}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < minutes * 6e4);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > limit;
}
