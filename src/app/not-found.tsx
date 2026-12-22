import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-6 bg-black p-6 text-center text-white">
      <Logo className="text-3xl" />
      <h1 className="text-4xl">هذه الصفحة غير موجودة</h1>
      <Link href="/products" className="btn bg-neon text-black hover:bg-white">
        عرض المنتجات
      </Link>
    </main>
  );
}
