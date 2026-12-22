"use client";
/* eslint-disable @next/next/no-img-element -- معاينة محلية قبل الرفع */
import { useEffect, useRef, useState } from "react";
import { Close } from "./icons";

type Item = { url: string; file?: File };

/** يصغّر الصورة في الجهاز قبل الرفع حتى يكون سريعاً على إنترنت الهاتف */
async function shrink(file: File, max: number): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 900_000) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const encode = (type: string) => new Promise<Blob | null>((r) => c.toBlob(r, type, 0.88));
    let blob = await encode("image/webp");
    if (blob?.type !== "image/webp") blob = await encode("image/jpeg"); // سفاري لا يكتب WebP
    return blob && blob.size < file.size ? new File([blob], "image", { type: blob.type }) : file;
  } catch {
    return file;
  }
}

export function ImagePicker({ name, initial, max, wide = false }: { name: string; initial: string[]; max: number; wide?: boolean }) {
  const [items, setItems] = useState<Item[]>(initial.map((url) => ({ url })));
  const [busy, setBusy] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dt = new DataTransfer();
    items.forEach((i) => i.file && dt.items.add(i.file));
    files.current!.files = dt.files;
  }, [items]);

  const add = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    const fresh: Item[] = [];
    for (const f of Array.from(list).slice(0, max)) {
      const file = await shrink(f, max === 1 ? 2400 : 1600);
      fresh.push({ url: URL.createObjectURL(file), file });
    }
    setItems((old) => (max === 1 ? fresh : [...old, ...fresh].slice(0, max)));
    setBusy(false);
    if (picker.current) picker.current.value = "";
  };

  const full = items.length >= max;
  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items.map((i) => (i.file ? "new" : i.url)))} readOnly />
      <input ref={files} type="file" name={`${name}_files`} multiple hidden tabIndex={-1} />
      <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} hidden aria-label="اختيار صورة" onChange={(e) => add(e.target.files)} />
      <ul className={`grid gap-3 ${max > 1 ? "grid-cols-2 sm:grid-cols-3" : wide ? "max-w-xl" : "max-w-44"}`}>
        {items.map((it, n) => (
          <li key={it.url}>
            <div className={`relative bg-shelf ${wide ? "aspect-video" : "aspect-square"}`}>
              <img src={it.url} alt={`صورة ${n + 1}`} className="absolute inset-0 size-full object-cover" />
              {max > 1 && (
                <button type="button" aria-label={`إزالة الصورة ${n + 1}`} onClick={() => setItems(items.filter((x) => x !== it))} className="absolute end-0 top-0 grid size-11 place-items-center bg-black text-white hover:bg-neon hover:text-black">
                  <Close />
                </button>
              )}
            </div>
            {max > 1 &&
              (n === 0 ? (
                <p className="flex min-h-11 items-center font-bold">الصورة الرئيسية</p>
              ) : (
                <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setItems([it, ...items.filter((x) => x !== it)])}>
                  اجعلها الرئيسية
                </button>
              ))}
          </li>
        ))}
        {!full && (
          <li>
            <button type="button" disabled={busy} onClick={() => picker.current?.click()} className={`w-full border-2 border-dashed border-black/50 font-bold hover:border-black hover:bg-neon ${wide ? "aspect-video" : "aspect-square"}`}>
              {busy ? "جارٍ التجهيز…" : "إضافة صورة"}
            </button>
          </li>
        )}
      </ul>
      {max === 1 && full && (
        <button type="button" disabled={busy} onClick={() => picker.current?.click()} className="mt-1 min-h-11 font-bold underline underline-offset-4">
          {busy ? "جارٍ التجهيز…" : "تغيير الصورة"}
        </button>
      )}
    </div>
  );
}
