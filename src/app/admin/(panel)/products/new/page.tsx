import type { Metadata } from "next";
import { saveProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/product-form";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/data";

export const metadata: Metadata = { title: "إضافة منتج" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 text-4xl">إضافة منتج</h1>
      <ProductForm categories={await getCategories()} action={saveProduct.bind(null, null)} />
    </div>
  );
}
