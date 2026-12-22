import "server-only";
import { BlobPreconditionFailedError, del, get, put } from "@vercel/blob";

/**
 * التخزين الدائم على Vercel. خارج Vercel لا يُستخدم هذا الملف،
 * وتُحفظ البيانات في مجلد data على القرص.
 */
export const useBlob = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export class Conflict extends Error {}

/** يعيد null إذا لم يوجد الملف، و"same" إذا لم يتغير منذ etag */
export async function blobRead(name: string, etag?: string, fresh = false) {
  const r = await get(name, { access: "private", useCache: !fresh, ifNoneMatch: etag });
  if (!r) return null;
  if (r.statusCode === 304) return "same" as const;
  return { bytes: new Uint8Array(await new Response(r.stream).arrayBuffer()), etag: r.blob.etag };
}

/** etag = null: ملف جديد ولا يجوز أن يكون موجوداً. وإلا يُكتب فقط إذا لم يغيّره أحد بعد قراءته */
export async function blobWrite(name: string, bytes: Uint8Array, etag: string | null, contentType: string) {
  try {
    const r = await put(name, Buffer.from(bytes), {
      access: "private",
      contentType,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
      ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }),
    });
    return r.etag;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(String(e)))) throw new Conflict();
    throw e;
  }
}

export const blobDelete = (names: string[]) => del(names);
