import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { unstable_cache } from "next/cache";
import type { DatabaseSync } from "node:sqlite";
import { useBlob } from "./blob";
import { read } from "./db";
import type { Category, Message, Product, Settings } from "./types";

const DEFAULTS: Settings = {
  heroImage: "/images/hero.webp",
  storeImage: "/images/rackdark.webp",
  aboutTitle: "معدّات تتحمّل تمرينك",
  aboutBody:
    "لاين جم متجر متخصص في الأجهزة الرياضية ومستلزمات اللياقة البدنية، للمنزل وللنادي.\n\nنعرض كل جهاز بصوره ومواصفاته وسعره بالدينار العراقي، حتى تعرف ما ستحصل عليه قبل أن تطلب.\n\nالطلب بسيط: اختر الجهاز، راسلنا عبر واتساب، ونتفق معك على التفاصيل مباشرة. وإذا كنت محتاراً بين جهازين، أخبرنا بهدفك والمساحة المتوفرة لديك وسنساعدك على الاختيار.",
  aboutImage: "/images/about.webp",
  phone: "",
  whatsapp: "",
  address: "",
  mapUrl: "",
  hours: "",
  instagram: "",
  facebook: "",
  tiktok: "",
};

type Row = Record<string, string | number | null>;

const toProduct = (r: Row): Product => ({
  id: r.id as number,
  name: r.name as string,
  description: r.description as string,
  price: r.price as number,
  oldPrice: r.old_price as number | null,
  specs: JSON.parse(r.specs as string),
  images: JSON.parse(r.images as string),
  categoryId: r.category_id as number | null,
  categoryName: r.category_name as string | null,
  featured: !!r.featured,
});

const PRODUCT_SQL =
  "SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC";

export function readSettings(d: DatabaseSync): Settings {
  const rows = d.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  const s: Settings = { ...DEFAULTS };
  for (const { key, value } of rows) if (key in s) s[key as keyof Settings] = value;
  return s;
}

const readSite = () =>
  read((d) => ({
    products: (d.prepare(PRODUCT_SQL).all() as Row[]).map(toProduct),
    categories: (
      d
        .prepare("SELECT c.*, (SELECT count(*) FROM products p WHERE p.category_id = c.id) AS count FROM categories c ORDER BY c.sort, c.id")
        .all() as (Category & { count: number })[]
    ).map((c) => ({ ...c })),
    settings: readSettings(d),
  }));

/** كل عملية حفظ في لوحة التحكم تُلغي هذه النسخة، فيظهر التعديل في الموقع فوراً */
export const SITE_TAG = "site";
const cachedSite = unstable_cache(readSite, ["site"], { tags: [SITE_TAG], revalidate: 3600 });

const getSite = cache(async () => {
  await connection();
  return useBlob ? cachedSite() : readSite();
});

export const getProducts = async () => (await getSite()).products;
export const getProduct = async (id: number) => (await getSite()).products.find((p) => p.id === id) ?? null;
export const getCategories = async () => (await getSite()).categories;
export const getSettings = async () => (await getSite()).settings;

export function saveSettings(d: DatabaseSync, values: Partial<Settings>) {
  const q = d.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value");
  for (const [k, v] of Object.entries(values)) q.run(k, v);
}

export async function getMessages(): Promise<Message[]> {
  await connection();
  const rows = await read((d) => d.prepare("SELECT * FROM messages ORDER BY id DESC LIMIT 300").all() as Row[]);
  return rows.map((r) => ({
    id: r.id as number,
    name: r.name as string,
    phone: r.phone as string,
    body: r.body as string,
    createdAt: r.created_at as string,
    read: !!r.read,
  }));
}

export async function countUnread() {
  await connection();
  return read((d) => (d.prepare("SELECT count(*) AS n FROM messages WHERE read = 0").get() as { n: number }).n);
}
