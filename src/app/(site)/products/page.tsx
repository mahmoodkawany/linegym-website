import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { getCategories, getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "المنتجات" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, products, categories] = await Promise.all([searchParams, getProducts(), getCategories()]);
  const initial = categories.find((c) => String(c.id) === category)?.id ?? null;
  return (
    <>
      <h1 className="wrap pt-12 pb-6 text-4xl md:pt-16 md:text-6xl">المنتجات</h1>
      <Catalog key={initial ?? 0} products={products} categories={categories} initialCategory={initial} />
    </>
  );
}
