"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-6 p-6 text-center">
      <h1 className="text-3xl">تعذّر تحميل الصفحة</h1>
      <button className="btn bg-black text-white hover:bg-neon hover:text-black" onClick={reset}>
        أعد المحاولة
      </button>
    </main>
  );
}
