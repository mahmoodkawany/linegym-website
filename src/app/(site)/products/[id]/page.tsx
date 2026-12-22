import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { WhatsApp } from "@/components/icons";
import { Price, ProductCard, discount } from "@/components/product-card";
import { getProduct, getProducts, getSettings } from "@/lib/data";
import { formatPrice, waLink } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(Number((await params).id));
  if (!p) return { title: "المنتج غير موجود" };
  return { title: p.name, description: p.description.slice(0, 160) || undefined, openGraph: { images: [p.images[0]] } };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct(Number((await params).id));
  if (!p) notFound();
  const [s, all, h] = await Promise.all([getSettings(), getProducts(), headers()]);
  const url = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/products/${p.id}`;
  const order = `مرحباً لاين جم، أريد طلب هذا المنتج:\n${p.name}\nالسعر: ${formatPrice(p.price)}\n${url}`;
  const related = all.filter((x) => x.id !== p.id && x.categoryId && x.categoryId === p.categoryId).slice(0, 3);
  const off = discount(p);

  return (
    <>
      <div className="wrap grid gap-10 py-8 md:py-14 lg:grid-cols-2 lg:gap-16">
        <Gallery images={p.images} name={p.name} />
        <div className="lg:pt-4">
          {p.categoryName && (
            <Link href={`/products?category=${p.categoryId}`} className="inline-flex min-h-11 items-center font-medium text-ash underline-offset-8 hover:underline">
              {p.categoryName}
            </Link>
          )}
          <h1 className="text-4xl md:text-5xl">{p.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Price p={p} className="text-3xl" />
            {off > 0 && <span className="bg-neon px-3 pt-1.5 pb-0.5 font-bold">خصم {off}%</span>}
          </div>
          {s.whatsapp ? (
            <a href={waLink(s.whatsapp, order)} target="_blank" rel="noopener noreferrer" className="btn mt-7 min-h-[60px] w-full bg-black text-xl text-white hover:bg-neon hover:text-black sm:w-auto sm:px-12">
              <WhatsApp className="size-6 -translate-y-0.5" />
              اطلب عبر واتساب
            </a>
          ) : (
            <Link href={`/contact?product=${p.id}`} className="btn mt-7 min-h-[60px] w-full bg-black text-xl text-white hover:bg-neon hover:text-black sm:w-auto sm:px-12">
              اطلب هذا المنتج
            </Link>
          )}
          {p.description && (
            <section className="mt-10">
              <h2 className="text-2xl">الوصف</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line text-lg">{p.description}</p>
            </section>
          )}
          {p.specs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl">المواصفات</h2>
              <dl className="mt-3 border-t-4 border-neon">
                {p.specs.map((x, i) => (
                  <div key={i} className="grid grid-cols-[2fr_3fr] gap-4 border-b border-black/15 py-3">
                    <dt className="text-ash">{x.label}</dt>
                    <dd className="font-bold">{x.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="wrap pb-16 md:pb-24">
          <h2 className="mb-8 border-t border-black/15 pt-12 text-3xl">من الفئة نفسها</h2>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((x) => (
              <ProductCard key={x.id} p={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
