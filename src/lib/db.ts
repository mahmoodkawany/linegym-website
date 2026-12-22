import "server-only";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { cache } from "react";
import { Conflict, blobRead, blobWrite, useBlob } from "./blob";

/** خارج Vercel: كل بيانات الموقع داخل هذا المجلد. انسخه = نسخة احتياطية كاملة. */
const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "./data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const REMOTE = "linegym.db";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  image TEXT,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL CHECK (price > 0),
  old_price INTEGER,
  specs TEXT NOT NULL DEFAULT '[]',
  images TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  body TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);`;

const FIRST_CATEGORIES: [string, string][] = [
  ["أجهزة الكارديو", "/images/treadmill.webp"],
  ["أجهزة القوة", "/images/rack.webp"],
  ["الدمبلز والأوزان", "/images/dumbbell.webp"],
  ["المقاعد", "/images/bench.webp"],
  ["الإكسسوارات", "/images/kettlebell.webp"],
];

type State = { db?: DatabaseSync; file?: string; etag: string | null; queue: Promise<unknown> };
const store = globalThis as unknown as { linegym?: State };
const state = (store.linegym ??= { etag: null, queue: Promise.resolve() });

function prepare(d: DatabaseSync) {
  d.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  d.exec(SCHEMA);
  // الفئات الأولى تُنشأ مرة واحدة فقط، فإذا حذفها المدير لا تعود
  const first = d.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('initialized', '1')").run();
  if (first.changes) {
    const add = d.prepare("INSERT OR IGNORE INTO categories (name, image, sort) VALUES (?, ?, ?)");
    FIRST_CATEGORIES.forEach(([name, image], i) => add.run(name, image, i + 1));
  }
  return d;
}

const tmpFile = () => path.join(tmpdir(), `linegym-${randomUUID()}.db`);

function swap(file: string, db: DatabaseSync, etag: string | null) {
  const old = { db: state.db, file: state.file };
  Object.assign(state, { db, file, etag });
  old.db?.close();
  if (old.file) rmSync(old.file, { force: true });
}

/** يتأكد أن النسخة المفتوحة هي آخر نسخة محفوظة */
async function load() {
  if (!useBlob) {
    if (process.env.VERCEL) throw new Error("Blob storage is not connected to this Vercel project");
    if (state.db) return;
    mkdirSync(UPLOADS_DIR, { recursive: true });
    const d = new DatabaseSync(path.join(DATA_DIR, "linegym.db"));
    d.exec("PRAGMA journal_mode = WAL;");
    state.db = prepare(d);
    return;
  }
  const before = state.etag;
  const remote = await blobRead(REMOTE, before ?? undefined, true);
  // عملية أخرى حدّثت النسخة أثناء الانتظار، ونسختها ليست أقدم من هذه
  if (remote === "same" || (state.db && state.etag !== before)) return;
  if (!remote && state.db) return;
  const file = tmpFile();
  if (remote) writeFileSync(file, remote.bytes);
  swap(file, prepare(new DatabaseSync(file)), remote?.etag ?? null);
}
const loadOnce = cache(load);

/** قراءة. الدالة متزامنة حتى لا تتبدل النسخة أثناء استخدامها */
export async function read<T>(fn: (d: DatabaseSync) => T): Promise<T> {
  await loadOnce();
  return fn(state.db!);
}

function transaction<T>(d: DatabaseSync, fn: (d: DatabaseSync) => T) {
  d.exec("BEGIN IMMEDIATE");
  try {
    const r = fn(d);
    d.exec("COMMIT");
    return r;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

/** تعديل. على Vercel يُعاد تنفيذه على أحدث نسخة إذا عدّل طلب آخر القاعدة في اللحظة نفسها */
export function write<T>(fn: (d: DatabaseSync) => T): Promise<T> {
  const job = async () => {
    for (let attempt = 0; ; attempt++) {
      await load();
      if (!useBlob) return transaction(state.db!, fn);
      const file = tmpFile();
      const base = state.etag;
      if (state.file && existsSync(state.file)) writeFileSync(file, readFileSync(state.file));
      const d = prepare(new DatabaseSync(file));
      try {
        const r = transaction(d, fn);
        const etag = await blobWrite(REMOTE, readFileSync(file), base, "application/vnd.sqlite3");
        swap(file, d, etag);
        return r;
      } catch (e) {
        d.close();
        rmSync(file, { force: true });
        if (!(e instanceof Conflict) || attempt >= 6) throw e;
        await new Promise((r) => setTimeout(r, 80 + Math.random() * 200 * (attempt + 1)));
      }
    }
  };
  const run = state.queue.then(job, job);
  state.queue = run.catch(() => {});
  return run;
}
