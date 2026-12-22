"use client";
import { useMemo, useState } from "react";
import { normalizeArabic } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { Search } from "./icons";
import { ProductCard } from "./product-card";

export function Catalog({ products, categories, initialCategory }: { products: Product[]; categories: Category[]; initialCategory: number | null }) {
  const [cat, setCat] = useState(initialCategory);
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const words = normalizeArabic(q).split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (cat && p.categoryId !== cat) return false;
      const text = normalizeArabic(`${p.name} ${p.description} ${p.categoryName ?? ""}`);
      return words.every((w) => text.includes(w));
    });
  }, [products, cat, q]);

  const pick = (id: number | null) => {
    setCat(id);
    window.history.replaceState(null, "", id ? `/products?category=${id}` : "/products");
  };

  return (
    <>
      <div className="border-b border-black/15">
        <div className="wrap flex flex-col gap-4 py-5 lg:flex-row-reverse lg:items-center lg:justify-between">
          <label className="relative block lg:w-80">
            <span className="sr-only">ابحث عن منتج</span>
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج" className="field ps-12" />
          </label>
          <div role="group" aria-label="فلترة حسب الفئة" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {[{ id: null, name: "الكل" }, ...categories].map((c) => (
              <button
                key={c.id ?? 0}
                onClick={() => pick(c.id)}
                aria-pressed={cat === c.id}
                className="min-h-12 shrink-0 border border-black/40 px-5 pt-1 font-medium transition-colors hover:border-black aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-neon"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap py-10 md:py-14">
        <p role="status" className="sr-only">
          عدد النتائج: {shown.length}
        </p>
        {shown.length ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <ProductCard key={p.id} p={p} priority={i < 3} />
            ))}
          </div>
        ) : (
          <div className="bg-shelf px-6 py-16 text-center">
            <p className="text-xl font-bold">{products.length ? "لا توجد منتجات مطابقة" : "لم تُضف منتجات بعد"}</p>
            {products.length > 0 && (
              <button
                className="btn mt-6 bg-black text-white hover:bg-neon hover:text-black"
                onClick={() => {
                  setQ("");
                  pick(null);
                }}
              >
                عرض كل المنتجات
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
