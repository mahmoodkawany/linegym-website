"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import { Logo } from "./logo";

const LINKS = [
  { href: "/admin", label: "المنتجات" },
  { href: "/admin/categories", label: "الفئات" },
  { href: "/admin/home", label: "صور الرئيسية" },
  { href: "/admin/about", label: "من نحن" },
  { href: "/admin/contact", label: "بيانات الاتصال" },
  { href: "/admin/messages", label: "الرسائل" },
  { href: "/admin/account", label: "كلمة المرور" },
];

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  const active = (h: string) => (h === "/admin" ? path === h || path.startsWith("/admin/products") : path === h);
  return (
    <aside className="bg-black text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
      <div className="flex items-center justify-between px-5 pt-5 lg:pb-6">
        <Logo className="text-xl" />
        <Link href="/" target="_blank" className="inline-flex min-h-11 items-center pt-1 text-smoke underline-offset-8 hover:text-white hover:underline lg:hidden">
          فتح الموقع
        </Link>
      </div>
      <nav aria-label="لوحة التحكم" className="flex overflow-x-auto px-2 [scrollbar-width:none] lg:block lg:px-0">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active(l.href) ? "page" : undefined}
            className="flex min-h-13 shrink-0 items-center gap-2 border-b-4 border-transparent px-3 pt-1 font-medium text-smoke hover:text-white aria-[current]:border-neon aria-[current]:text-white lg:border-s-4 lg:border-b-0 lg:px-5 lg:aria-[current]:bg-white/10"
          >
            {l.label}
            {l.href.endsWith("messages") && unread > 0 && <span className="bg-neon px-2 pt-0.5 text-sm leading-5 font-bold text-black">{unread}</span>}
          </Link>
        ))}
        <form action={logout} className="shrink-0 lg:hidden">
          <button className="min-h-13 px-3 pt-1 text-smoke hover:text-white">خروج</button>
        </form>
      </nav>
      <div className="mt-auto hidden border-t border-white/15 p-5 lg:grid">
        <Link href="/" target="_blank" className="flex min-h-11 items-center text-smoke hover:text-white">
          فتح الموقع
        </Link>
        <form action={logout}>
          <button className="min-h-11 text-smoke hover:text-white">تسجيل الخروج</button>
        </form>
      </div>
    </aside>
  );
}
