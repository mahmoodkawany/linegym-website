import Image from "next/image";
import Link from "next/link";
import { ContactList } from "@/components/contact-links";
import { ProductCard, discount } from "@/components/product-card";
import { getCategories, getProducts, getSettings } from "@/lib/data";

function Head({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 className="text-3xl md:text-5xl">{title}</h2>
      {href && (
        <Link href={href} className="inline-flex min-h-11 items-center border-b-4 border-neon pt-1 font-bold hover:bg-neon">
          {link}
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const [s, products, categories] = await Promise.all([getSettings(), getProducts(), getCategories()]);
  const chosen = products.filter((p) => p.featured);
  const featured = (chosen.length ? chosen : products).slice(0, 6);
  const offers = products.filter((p) => discount(p) > 0).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden bg-black text-white xl:h-[min(calc(100dvh-72px),780px)]">
        <div className="relative z-10 wrap flex h-full items-center pt-12 pb-4 xl:py-0">
          <div className="xl:ms-0 xl:w-[46%] xl:pt-40">
            <h1 className="text-[clamp(2.9rem,6.4vw,5.6rem)] leading-[1.12]">ابدأ رحلتك نحو القوة</h1>
            <p className="mt-5 max-w-md text-lg text-smoke md:text-xl">أجهزة رياضية ومستلزمات لياقة للمنزل والنادي، تختارها من هنا وتطلبها عبر واتساب.</p>
            <Link href="/products" className="btn mt-8 min-h-[60px] bg-neon px-10 text-xl text-black hover:bg-white">
              اكتشف منتجاتنا
            </Link>
          </div>
        </div>
        <div className="relative aspect-[5/4] sm:aspect-[2/1] xl:absolute xl:inset-0 xl:aspect-auto">
          <Image src={s.heroImage} alt="أجهزة وأوزان رياضية من لاين جم" fill priority sizes="(min-width:640px) 100vw, 160vw" className="object-cover object-left" />
          <div className="absolute inset-0 hidden bg-linear-to-l from-black/75 via-black/20 via-45% to-transparent to-60% xl:block" />
        </div>
      </section>

      {categories.length > 0 && (
        <section className="bg-white pt-16 md:pt-24">
          <div className="wrap">
            <Head title="تسوّق حسب الفئة" />
          </div>
          <ul className="flex flex-wrap border-b-4 border-neon bg-shelf">
            {categories.map((c) => (
              <li key={c.id} className="min-w-[50%] flex-1 sm:min-w-[33.33%] lg:min-w-[18%]">
                <Link href={`/products?category=${c.id}`} className="group block bg-shelf">
                  <span className="relative block aspect-square overflow-hidden md:aspect-[4/5]">
                    {c.image && <Image src={c.image} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />}
                  </span>
                  <span className="flex min-h-16 items-center bg-white px-5 pt-1 text-lg font-bold transition-colors group-hover:bg-black group-hover:text-neon md:text-xl">
                    {c.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap py-16 md:py-24">
        <Head title="منتجات مميزة" {...(featured.length > 0 && { href: "/products", link: "كل المنتجات" })} />
        {featured.length ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <p className="bg-shelf px-6 py-14 text-center text-lg">
            نجهّز المنتجات للعرض الآن.{" "}
            <Link href="/contact" className="font-bold underline underline-offset-8">
              راسلنا عن الجهاز الذي تبحث عنه
            </Link>
          </p>
        )}
      </section>

      {offers.length > 0 && (
        <section className="bg-neon py-16 md:py-24">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_3fr]">
            <div>
              <h2 className="text-4xl md:text-6xl">عروض خاصة</h2>
              <p className="mt-4 max-w-xs text-lg font-medium">أسعار مخفّضة على أجهزة مختارة.</p>
            </div>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {offers.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="grid bg-black text-white lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:order-2 lg:aspect-auto lg:min-h-[600px]">
          <Image src={s.storeImage} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-14 md:py-20 lg:pe-16 lg:ps-[max(40px,calc((100vw-1280px)/2+40px))]">
          <h2 className="text-3xl md:text-5xl">نساعدك تختار الجهاز المناسب</h2>
          <p className="mt-4 max-w-md text-lg text-smoke">أخبرنا بهدفك والمساحة المتوفرة لديك، ونقترح عليك ما يناسبك.</p>
          <ContactList s={s} className="mt-6" />
          <div className="mt-8">
            <Link href="/contact" className="btn border-2 border-neon text-neon hover:bg-neon hover:text-black">
              تواصل معنا
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
