"use server";
import { revalidatePath } from "next/cache";
import { tooMany } from "@/lib/auth";
import { write } from "@/lib/db";
import { latinDigits } from "@/lib/format";
import type { ActionResult } from "@/lib/types";

export async function sendMessage(fd: FormData): Promise<ActionResult> {
  const get = (k: string) => String(fd.get(k) ?? "").trim();
  const done = { ok: true, message: "وصلت رسالتك. سنتواصل معك قريباً." };
  if (get("website")) return done; // حقل مخفي تملؤه برامج الإزعاج فقط
  const name = get("name"), phone = latinDigits(get("phone")), body = get("body");
  if (name.length < 2 || name.length > 80) return { ok: false, message: "اكتب اسمك." };
  if (!/^[+\d][\d\s-]{6,19}$/.test(phone)) return { ok: false, message: "اكتب رقم هاتف صحيحاً، مثل 07701234567." };
  if (body.length < 3 || body.length > 2000) return { ok: false, message: "اكتب رسالتك (حتى 2000 حرف)." };
  if (await tooMany("contact", 5, 10)) return { ok: false, message: "أرسلت عدة رسائل. انتظر بضع دقائق ثم حاول مجدداً." };
  await write((d) => d.prepare("INSERT INTO messages (name, phone, body) VALUES (?, ?, ?)").run(name, phone, body));
  revalidatePath("/admin", "layout");
  return done;
}
