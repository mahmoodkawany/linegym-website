"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, hashPassword, requireAdmin, setupCodeOk, startSession, tooMany, verifyPassword } from "@/lib/auth";
import { SITE_TAG, readSettings, saveSettings } from "@/lib/data";
import { read, write } from "@/lib/db";
import { latinDigits, waNumber } from "@/lib/format";
import type { ActionResult, Settings } from "@/lib/types";
import { UploadError, readImages, removeImages } from "@/lib/uploads";

const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (message: string): ActionResult => ({ ok: false, message });
const saved = (message = "تم الحفظ، والتعديل ظاهر في الموقع الآن."): ActionResult => ({ ok: true, message });
const refresh = () => {
  updateTag(SITE_TAG);
  revalidatePath("/", "layout");
};
const toInt = (s: string) => {
  const d = latinDigits(s).replace(/[,،٬.\s]/g, "");
  return /^\d{1,10}$/.test(d) ? Number(d) : NaN;
};

/* ---------- الدخول ---------- */

export async function login(fd: FormData): Promise<ActionResult> {
  if (await tooMany("login", 8, 10)) return fail("محاولات كثيرة. انتظر 10 دقائق ثم حاول مجدداً.");
  const username = text(fd, "username").toLowerCase();
  const a = await read(
    (d) => d.prepare("SELECT id, password FROM admins WHERE username = ?").get(username) as { id: number; password: string } | undefined,
  );
  if (!a || !(await verifyPassword(String(fd.get("password") ?? ""), a.password))) return fail("اسم المستخدم أو كلمة المرور غير صحيحة.");
  await startSession(a.id);
  redirect("/admin");
}

export async function createFirstAdmin(fd: FormData): Promise<ActionResult> {
  const username = text(fd, "username").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (await tooMany("setup", 10, 10)) return fail("محاولات كثيرة. انتظر 10 دقائق ثم حاول مجدداً.");
  if (!setupCodeOk(text(fd, "code"))) return fail("رمز التفعيل غير صحيح.");
  if (username.length < 3) return fail("اسم المستخدم 3 أحرف على الأقل.");
  if (password.length < 8) return fail("كلمة المرور 8 أحرف على الأقل.");
  if (password !== String(fd.get("confirm") ?? "")) return fail("كلمتا المرور غير متطابقتين.");
  const hash = await hashPassword(password);
  // الشرط داخل الاستعلام نفسه حتى لا يُنشأ مديران إذا وصل طلبان معاً
  const r = await write((d) =>
    d.prepare("INSERT INTO admins (username, password) SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM admins)").run(username, hash),
  );
  if (!r.changes) return fail("يوجد مدير بالفعل. أعد تحميل الصفحة وسجّل الدخول.");
  await startSession(Number(r.lastInsertRowid));
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(fd: FormData): Promise<ActionResult> {
  const me = await requireAdmin();
  const password = String(fd.get("password") ?? "");
  const row = await read((d) => d.prepare("SELECT password FROM admins WHERE id = ?").get(me.id) as { password: string });
  if (await tooMany("password", 8, 10)) return fail("محاولات كثيرة. انتظر 10 دقائق ثم حاول مجدداً.");
  if (!(await verifyPassword(String(fd.get("current") ?? ""), row.password))) return fail("كلمة المرور الحالية غير صحيحة.");
  if (password.length < 8) return fail("كلمة المرور الجديدة 8 أحرف على الأقل.");
  if (password !== String(fd.get("confirm") ?? "")) return fail("كلمتا المرور غير متطابقتين.");
  const hash = await hashPassword(password);
  await write((d) => {
    d.prepare("UPDATE admins SET password = ? WHERE id = ?").run(hash, me.id);
    d.prepare("DELETE FROM sessions WHERE admin_id = ?").run(me.id);
  });
  await startSession(me.id);
  return saved("تم تغيير كلمة المرور.");
}

/* ---------- المنتجات ---------- */

export async function saveProduct(id: number | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const name = text(fd, "name");
  const price = toInt(text(fd, "price"));
  const oldRaw = text(fd, "old_price");
  const oldPrice = oldRaw ? toInt(oldRaw) : null;
  const category = Number(text(fd, "category")) || null;
  if (!name || name.length > 150) return fail("اكتب اسم المنتج.");
  if (!(price > 0)) return fail("اكتب السعر أرقاماً فقط، مثل 125000.");
  if (oldPrice !== null && !(oldPrice > price)) return fail("السعر قبل الخصم يجب أن يكون أكبر من السعر الحالي.");
  if (category && !(await read((d) => d.prepare("SELECT 1 FROM categories WHERE id = ?").get(category)))) return fail("الفئة المختارة لم تعد موجودة. اختر فئة أخرى.");

  const values = fd.getAll("spec_value").map(String);
  const specs = fd
    .getAll("spec_label")
    .map((l, i) => ({ label: String(l).trim(), value: (values[i] ?? "").trim() }))
    .filter((s) => s.label && s.value)
    .slice(0, 40);

  let current: string[] = [];
  if (id !== null) {
    const row = await read((d) => d.prepare("SELECT images FROM products WHERE id = ?").get(id) as { images: string } | undefined);
    if (!row) return fail("هذا المنتج محذوف.");
    current = JSON.parse(row.images);
  }
  let imgs;
  try {
    imgs = await readImages(fd, "images", current, 3);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }
  if (!imgs.images.length) return fail("أضف صورة واحدة على الأقل.");

  const row = [name, text(fd, "description").slice(0, 5000), price, oldPrice, JSON.stringify(specs), JSON.stringify(imgs.images), category, fd.get("featured") ? 1 : 0];
  await write((d) => {
    if (id === null) d.prepare("INSERT INTO products (name, description, price, old_price, specs, images, category_id, featured) VALUES (?,?,?,?,?,?,?,?)").run(...row);
    else d.prepare("UPDATE products SET name=?, description=?, price=?, old_price=?, specs=?, images=?, category_id=?, featured=? WHERE id=?").run(...row, id);
  });
  await removeImages(imgs.removed);
  refresh();
  redirect(`/admin?done=${id === null ? "added" : "saved"}`);
}

export async function updatePrice(id: number, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const price = toInt(text(fd, "price"));
  if (!(price > 0)) return fail("رقم غير صحيح");
  // إذا صار السعر الجديد أعلى من «قبل الخصم» يُلغى الخصم
  await write((d) => d.prepare("UPDATE products SET price = ?, old_price = CASE WHEN old_price > ? THEN old_price END WHERE id = ?").run(price, price, id));
  refresh();
  return saved("تم الحفظ");
}

export async function deleteProduct(id: number): Promise<ActionResult> {
  await requireAdmin();
  const row = await write((d) => d.prepare("DELETE FROM products WHERE id = ? RETURNING images").get(id) as { images: string } | undefined);
  if (row) await removeImages(JSON.parse(row.images));
  refresh();
  return saved("تم حذف المنتج.");
}

/* ---------- الفئات ---------- */

export async function saveCategory(id: number | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const name = text(fd, "name");
  if (!name || name.length > 60) return fail("اكتب اسم الفئة.");
  if (await read((d) => d.prepare("SELECT 1 FROM categories WHERE name = ? AND id IS NOT ?").get(name, id))) return fail("توجد فئة بهذا الاسم.");
  const row = id === null ? null : await read((d) => d.prepare("SELECT image FROM categories WHERE id = ?").get(id) as { image: string | null } | undefined);
  if (row === undefined) return fail("هذه الفئة محذوفة.");
  let imgs;
  try {
    imgs = await readImages(fd, "image", row?.image ? [row.image] : [], 1);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }
  const image = imgs.images[0] ?? null;
  await write((d) => {
    if (id === null) d.prepare("INSERT INTO categories (name, image, sort) VALUES (?, ?, (SELECT coalesce(max(sort),0)+1 FROM categories))").run(name, image);
    else d.prepare("UPDATE categories SET name = ?, image = ? WHERE id = ?").run(name, image, id);
  });
  await removeImages(imgs.removed);
  refresh();
  return saved(id === null ? "تمت إضافة الفئة." : undefined);
}

export async function deleteCategory(id: number): Promise<ActionResult> {
  await requireAdmin();
  const row = await write((d) => d.prepare("DELETE FROM categories WHERE id = ? RETURNING image").get(id) as { image: string | null } | undefined);
  await removeImages([row?.image]);
  refresh();
  return saved("تم حذف الفئة.");
}

/* ---------- محتوى الموقع ---------- */

async function saveImageSettings(fd: FormData, keys: ("heroImage" | "storeImage" | "aboutImage")[]) {
  const s = await read(readSettings);
  const values: Partial<Settings> = {};
  const removed: string[] = [];
  for (const k of keys) {
    const r = await readImages(fd, k, [s[k]], 1);
    if (!r.images[0]) throw new UploadError("كل قسم يحتاج صورة. اختر صورة بديلة قبل الحفظ.");
    values[k] = r.images[0];
    removed.push(...r.removed);
  }
  return { values, removed };
}

export async function saveHome(fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const { values, removed } = await saveImageSettings(fd, ["heroImage", "storeImage"]);
    await write((d) => saveSettings(d, values));
    await removeImages(removed);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }
  refresh();
  return saved();
}

export async function saveAbout(fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const aboutTitle = text(fd, "aboutTitle"), aboutBody = text(fd, "aboutBody");
  if (!aboutTitle || !aboutBody) return fail("اكتب العنوان والنص.");
  try {
    const { values, removed } = await saveImageSettings(fd, ["aboutImage"]);
    await write((d) => saveSettings(d, { ...values, aboutTitle, aboutBody }));
    await removeImages(removed);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }
  refresh();
  return saved();
}

export async function saveContact(fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const v: Partial<Settings> = { address: text(fd, "address"), hours: text(fd, "hours") };
  for (const [k, label] of [["phone", "الهاتف"], ["whatsapp", "واتساب"]] as const) {
    const n = latinDigits(text(fd, k));
    if (n && !/^[+\d][\d\s-]{6,19}$/.test(n)) return fail(`رقم ${label} غير صحيح. مثال: 07701234567`);
    v[k] = n;
  }
  if (v.whatsapp && waNumber(v.whatsapp).length < 11) return fail("رقم واتساب ناقص. مثال: 07701234567");
  for (const [k, label] of [["mapUrl", "الخريطة"], ["instagram", "إنستغرام"], ["facebook", "فيسبوك"], ["tiktok", "تيك توك"]] as const) {
    let u = text(fd, k);
    if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
    if (u && !(URL.canParse(u) && new URL(u).hostname.includes("."))) return fail(`رابط ${label} غير صحيح. انسخه كاملاً من المتصفح.`);
    v[k] = u;
  }
  await write((d) => saveSettings(d, v));
  refresh();
  return saved();
}

/* ---------- الرسائل ---------- */

export async function markRead(id: number): Promise<ActionResult> {
  await requireAdmin();
  await write((d) => d.prepare("UPDATE messages SET read = 1 - read WHERE id = ?").run(id));
  refresh();
  return null;
}

export async function deleteMessage(id: number): Promise<ActionResult> {
  await requireAdmin();
  await write((d) => d.prepare("DELETE FROM messages WHERE id = ?").run(id));
  refresh();
  return null;
}
