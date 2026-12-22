import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/product-form";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getProduct } from "@/lib/data";

export const metadata: Metadata = { title: "تعديل منتج" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const p = await getProduct(Number((await params).id));
  if (!p) notFound();
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">تعديل المنتج</h1>
      <Link href={`/products/${p.id}`} target="_blank" className="mb-6 inline-flex min-h-11 items-center underline underline-offset-4">
        عرضه في الموقع
      </Link>
      <ProductForm product={p} categories={await getCategories()} action={saveProduct.bind(null, p.id)} />
    </div>
  );
}
