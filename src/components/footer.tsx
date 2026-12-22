import Link from "next/link";
import type { Settings } from "@/lib/types";
import { Socials } from "./contact-links";
import { NAV } from "./header-nav";
import { Logo } from "./logo";

export function Footer({ s, year }: { s: Settings; year: number }) {
  return (
    <footer className="mt-auto border-t-4 border-neon bg-black text-white">
      <div className="wrap grid gap-10 pt-14 pb-12 md:grid-cols-[1fr_auto]">
        <div>
          <Logo className="text-4xl" />
          <p className="mt-5 max-w-sm text-smoke">أجهزة رياضية ومستلزمات لياقة بدنية للمنزل والنادي.</p>
          <div className="mt-6">
            <Socials s={s} />
          </div>
        </div>
        <nav aria-label="روابط التذييل">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-1 md:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center text-lg font-medium hover:text-neon">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-5 text-[15px] text-smoke">جميع الحقوق محفوظة، لاين جم {year}</p>
      </div>
    </footer>
  );
}
