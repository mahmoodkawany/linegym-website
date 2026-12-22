const nf = new Intl.NumberFormat("en-US");
export const formatPrice = (n: number) => `${nf.format(n)} د.ع`;

/** يحوّل الأرقام العربية والفارسية إلى أرقام لاتينية */
export const latinDigits = (s: string) =>
  s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

/** رقم دولي لرابط واتساب: 0770… يصبح 964770… */
export function waNumber(raw: string) {
  let d = latinDigits(raw).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("9640")) d = "964" + d.slice(4);
  else if (d.startsWith("0")) d = "964" + d.slice(1);
  else if (d.length === 10 && d.startsWith("7")) d = "964" + d;
  return d;
}
export const waLink = (raw: string, text?: string) =>
  `https://wa.me/${waNumber(raw)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** توحيد الحروف حتى يجد البحث «اجهزة» عند كتابة «أجهزة» */
export const normalizeArabic = (s: string) =>
  latinDigits(s)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
