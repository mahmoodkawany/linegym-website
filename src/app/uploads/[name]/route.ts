import { readFile } from "node:fs/promises";
import path from "node:path";
import { blobRead, useBlob } from "@/lib/blob";
import { UPLOADS_DIR } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9-]+\.webp$/.test(name)) return new Response(null, { status: 404 });
  try {
    let bytes: Uint8Array<ArrayBuffer>;
    if (useBlob) {
      const r = await blobRead(`uploads/${name}`);
      if (!r || r === "same") return new Response(null, { status: 404 });
      bytes = r.bytes;
    } else bytes = new Uint8Array(await readFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, name)));
    return new Response(bytes, {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
