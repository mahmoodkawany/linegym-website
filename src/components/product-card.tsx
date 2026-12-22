import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export const discount = (p: Product) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

export function Price({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 ${className}`}>
      <span className="font-black">{formatPrice(p.price)}</span>
      {discount(p) > 0 && (
        <s className="text-[0.75em] opacity-65">
          <span className="sr-only">السعر قبل الخصم: </span>
          {formatPrice(p.oldPrice!)}
        </s>
      )}
    </p>
  );
}

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const off = discount(p);
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden bg-shelf">
        <Image src={p.images[0]} alt={p.name} fill priority={priority} sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="object-cover" />
        {p.images[1] && (
          <Image
            src={p.images[1]}
            alt=""
            fill
            sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
            className="object-cover opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100"
          />
        )}
        {off > 0 && <span className="absolute start-0 top-0 bg-neon px-3 pt-1.5 pb-0.5 font-bold text-black">خصم {off}%</span>}
      </div>
      <div className="flex grow flex-col pt-4">
        <h3 className="text-xl font-bold">{p.name}</h3>
        <Price p={p} className="mt-1 text-xl" />
        <Link
          href={`/products/${p.id}`}
          aria-label={`عرض تفاصيل ${p.name}`}
          className="btn mt-4 w-full border-2 border-current transition-colors after:absolute after:inset-0 group-hover:border-black group-hover:bg-black group-hover:text-white"
        >
          عرض التفاصيل
        </Link>
      </div>
    </article>
  );
}
