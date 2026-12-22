import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "من نحن" };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <div className="relative aspect-[4/3] bg-black md:aspect-[21/9]">
        <Image src={s.aboutImage} alt="أجهزة وأوزان لاين جم" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="wrap grid gap-x-16 gap-y-6 py-14 md:py-24 lg:grid-cols-[2fr_3fr]">
        <h1 className="text-4xl md:text-6xl">{s.aboutTitle}</h1>
        <div>
          <p className="max-w-prose whitespace-pre-line text-lg md:text-xl md:leading-relaxed">{s.aboutBody}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/products" className="btn bg-black text-white hover:bg-neon hover:text-black">
              اكتشف منتجاتنا
            </Link>
            <Link href="/contact" className="btn border-2 border-black hover:bg-black hover:text-white">
              تواصل معنا
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
