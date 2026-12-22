"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-shelf">
        {images.map((src, n) => (
          <Image
            key={src}
            src={src}
            alt={n === 0 ? name : `${name}، صورة ${n + 1}`}
            fill
            priority={n === 0}
            loading={n === 0 ? undefined : "lazy"}
            sizes="(min-width:1024px) 620px, 100vw"
            aria-hidden={n !== i}
            className={`object-cover transition-opacity duration-300 ${n === i ? "" : "opacity-0"}`}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-3">
          {images.map((src, n) => (
            <button
              key={src}
              onClick={() => setI(n)}
              aria-label={`عرض الصورة ${n + 1}`}
              aria-pressed={n === i}
              className="relative aspect-square border-b-4 border-transparent bg-shelf opacity-70 transition hover:opacity-100 aria-pressed:border-neon aria-pressed:opacity-100"
            >
              <Image src={src} alt="" fill sizes="200px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
