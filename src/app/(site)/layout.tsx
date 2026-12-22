import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 bg-neon p-3 focus:not-sr-only focus:absolute">
        انتقل إلى المحتوى
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer s={s} year={new Date().getFullYear()} />
    </div>
  );
}
