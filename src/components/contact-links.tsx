import { waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { Clock, Facebook, Instagram, Phone, Pin, TikTok, WhatsApp } from "./icons";

/** تظهر البيانات التي أدخلها المدير فقط، ولا يظهر أي حقل فارغ */
export function ContactList({ s, className = "" }: { s: Settings; className?: string }) {
  const rows = [
    s.phone && { icon: <Phone />, label: "الهاتف", value: s.phone, href: `tel:${s.phone.replace(/[^\d+]/g, "")}`, ltr: true },
    s.whatsapp && { icon: <WhatsApp />, label: "واتساب", value: s.whatsapp, href: waLink(s.whatsapp), ltr: true },
    s.address && { icon: <Pin />, label: "موقع المتجر", value: s.address, href: s.mapUrl },
    !s.address && s.mapUrl && { icon: <Pin />, label: "موقع المتجر", value: "افتح الموقع على الخريطة", href: s.mapUrl },
    s.hours && { icon: <Clock />, label: "أوقات العمل", value: s.hours },
  ].filter((r) => !!r);
  if (!rows.length) return null;
  return (
    <dl className={`divide-y divide-current/20 ${className}`}>
      {rows.map((r) => (
        <div key={r.label} className="flex gap-4 py-4">
          <span className="mt-1 shrink-0">{r.icon}</span>
          <div className="min-w-0">
            <dt className="text-[15px] opacity-70">{r.label}</dt>
            <dd className="text-xl font-bold break-words">
              {r.href ? (
                <a href={r.href} dir={r.ltr ? "ltr" : undefined} className="underline-offset-8 hover:underline" {...(r.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                  {r.value}
                </a>
              ) : (
                r.value
              )}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

export function Socials({ s }: { s: Settings }) {
  const items = [
    { href: s.instagram, label: "إنستغرام", icon: <Instagram /> },
    { href: s.facebook, label: "فيسبوك", icon: <Facebook /> },
    { href: s.tiktok, label: "تيك توك", icon: <TikTok /> },
  ].filter((i) => i.href);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i.label}>
          <a
            href={i.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center gap-2.5 border border-current/35 px-4 font-medium transition-colors hover:border-neon hover:bg-neon hover:text-black"
          >
            {i.icon}
            <span className="pt-1">{i.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
