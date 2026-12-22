import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const arabic = localFont({
  src: [
    { path: "../fonts/tajawal-arabic-400-normal.woff2", weight: "400" },
    { path: "../fonts/tajawal-arabic-500-normal.woff2", weight: "500" },
    { path: "../fonts/tajawal-arabic-700-normal.woff2", weight: "700" },
    { path: "../fonts/tajawal-arabic-900-normal.woff2", weight: "900" },
  ],
  declarations: [
    { prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+200C-200E, U+2010-2011, U+FB50-FDFF, U+FE70-FEFC" },
  ],
  adjustFontFallback: false,
  variable: "--font-ar",
});
const latin = localFont({
  src: [
    { path: "../fonts/tajawal-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/tajawal-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/tajawal-latin-700-normal.woff2", weight: "700" },
    { path: "../fonts/tajawal-latin-900-normal.woff2", weight: "900" },
  ],
  adjustFontFallback: false,
  variable: "--font-la",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://linegym.fitness"),
  title: { default: "لاين جم LINEGYM | أجهزة رياضية ومستلزمات اللياقة", template: "%s | لاين جم LINEGYM" },
  description: "أجهزة رياضية ومستلزمات لياقة بدنية للمنزل والنادي، بأسعار واضحة بالدينار العراقي وطلب مباشر عبر واتساب.",
  openGraph: { locale: "ar_IQ", type: "website", siteName: "LINEGYM", images: ["/images/hero.webp"] },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`}>
      <body>{children}</body>
    </html>
  );
}
