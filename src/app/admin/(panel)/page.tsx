import Image from "next/image";
import Link from "next/link";
import { DeleteButton } from "@/components/delete-button";
import { PriceEditor } from "@/components/price-editor";
import { discount } from "@/components/product-card";
import { requireAdmin } from "@/lib/auth";
import { getProducts } from "@/lib/data";
import { deleteProduct, updatePrice } from "../actions";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const [products, { done }] = await Promise.all([getProducts(), searchParams]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">المنتجات</h1>
        <Link href="/admin/products/new" className="btn bg-neon hover:bg-black hover:text-white">
          إضافة منتج
        </Link>
      </div>
      {done && (
        <p role="status" className="mb-6 bg-neon px-4 pt-3 pb-2 font-bold">
          {done === "added" ? "تمت إضافة المنتج، وهو ظاهر في الموقع الآن." : "تم حفظ المنتج، والتعديل ظاهر في الموقع الآن."}
        </p>
      )}
      {products.length ? (
        <ul className="border-t border-black/15">
          {products.map((p) => (
            <li key={p.id} className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-b border-black/15 py-4 md:grid-cols-[72px_minmax(0,1fr)_auto_auto]">
              <div className="relative size-18 bg-shelf">
                <Image src={p.images[0]} alt="" fill sizes="72px" className="object-cover" />
              </div>
              <div>
                <Link href={`/admin/products/${p.id}`} className="text-lg font-bold underline-offset-4 hover:underline">
                  {p.name}
                </Link>
                <p className="text-[15px] text-ash">
                  {[p.categoryName ?? "بدون فئة", p.featured && "مميز", discount(p) > 0 && `خصم ${discount(p)}%`].filter(Boolean).join("، ")}
                </p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <PriceEditor key={p.price} price={p.price} name={p.name} action={updatePrice.bind(null, p.id)} />
              </div>
              <div className="col-span-2 flex items-center gap-2 md:col-span-1">
                <Link href={`/admin/products/${p.id}`} className="inline-flex min-h-11 items-center px-2 font-medium underline-offset-4 hover:underline">
                  تعديل
                </Link>
                <DeleteButton action={deleteProduct.bind(null, p.id)} title={`حذف «${p.name}»؟`} note="يُحذف المنتج وصوره من الموقع نهائياً." />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="bg-shelf px-6 py-16 text-center">
          <p className="text-xl font-bold">لا توجد منتجات بعد</p>
          <p className="mt-1">أضف أول منتج ليظهر في الموقع مباشرة.</p>
        </div>
      )}
    </>
  );
}
