import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { blobDelete, blobWrite, useBlob } from "./blob";
import { UPLOADS_DIR } from "./db";

export class UploadError extends Error {}

/** يتحقق من الصورة ويصغّرها ويحفظها بصيغة WebP خفيفة */
export async function saveImage(file: File, max = 1600): Promise<string> {
  if (file.size > 12 * 1024 * 1024) throw new UploadError("حجم الصورة أكبر من 12 ميغابايت. اختر صورة أصغر.");
  const name = `${randomUUID()}.webp`;
  let bytes: Buffer;
  try {
    bytes = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new UploadError("تعذّرت قراءة الصورة. استخدم صورة JPG أو PNG أو WebP.");
  }
  if (useBlob) await blobWrite(`uploads/${name}`, bytes, null, "image/webp");
  else {
    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeFile(path.join(UPLOADS_DIR, name), bytes);
  }
  return `/uploads/${name}`;
}

/** يحذف الصور المرفوعة فقط، ولا يمس صور الموقع الأصلية */
export async function removeImages(urls: (string | null | undefined)[]) {
  const names = urls.filter((u): u is string => !!u && /^\/uploads\/[a-f0-9-]+\.webp$/.test(u)).map((u) => path.basename(u));
  if (!names.length) return;
  // بقاء صورة غير مستخدمة لا يضر، فلا نُفشل الحفظ بسببها
  if (useBlob) await blobDelete(names.map((n) => `uploads/${n}`)).catch(console.error);
  else await Promise.all(names.map((n) => unlink(path.join(UPLOADS_DIR, n)).catch(() => {})));
}

/**
 * يقرأ حقل ImagePicker: `name` فيه الترتيب (روابط محفوظة أو "new")
 * و`name_files` فيه الملفات الجديدة بالترتيب نفسه.
 */
export async function readImages(fd: FormData, name: string, current: string[], limit: number) {
  const order: unknown = JSON.parse(String(fd.get(name) || "[]"));
  const files = fd.getAll(`${name}_files`).filter((f): f is File => f instanceof File && f.size > 0);
  if (!Array.isArray(order) || order.length > limit) throw new UploadError(`الحد الأقصى ${limit} صور.`);
  const images: string[] = [];
  const added: string[] = [];
  try {
    for (const item of order) {
      if (item === "new") {
        const f = files.shift();
        if (!f) continue;
        const url = await saveImage(f, limit === 1 ? 2400 : 1600);
        added.push(url);
        images.push(url);
      } else if (typeof item === "string" && current.includes(item)) images.push(item);
    }
  } catch (e) {
    await removeImages(added);
    throw e;
  }
  return { images, removed: current.filter((u) => !images.includes(u)) };
}
