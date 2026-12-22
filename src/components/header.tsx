"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV } from "./header-nav";
import { Close, Menu } from "./icons";
import { Logo } from "./logo";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className="sticky top-0 z-40 bg-black text-white">
      <div className="wrap flex h-[72px] items-center justify-between">
        <Link href="/" aria-label="LINEGYM، الصفحة الرئيسية" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden h-full gap-9 md:flex" aria-label="القائمة الرئيسية">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className="flex items-center border-b-4 border-transparent pt-2 font-medium text-smoke transition-colors hover:text-white aria-[current]:border-neon aria-[current]:text-white"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          className="-me-3 grid size-12 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          onClick={() => setOpen(!open)}
        >
          {open ? <Close className="size-7" /> : <Menu className="size-7" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="absolute inset-x-0 top-full border-t border-white/15 bg-black pb-6 md:hidden" aria-label="القائمة">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={active(n.href) ? "page" : undefined}
              className="wrap flex min-h-16 items-center text-2xl font-bold aria-[current]:text-neon"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
