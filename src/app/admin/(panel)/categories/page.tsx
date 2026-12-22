import type { Metadata } from "next";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/action-form";
import { DeleteButton } from "@/components/delete-button";
import { ImagePicker } from "@/components/image-picker";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/data";

export const metadata: Metadata = { title: "الفئات" };

export default async function AdminCategories() {
  await requireAdmin();
  const cats = await getCategories();
  return (
    <>
      <h1 className="mb-6 text-4xl">الفئات</h1>
      <ul className="border-t border-black/15">
        {cats.map((c) => (
          <li key={c.id} className="border-b border-black/15">
            <details className="group">
              <summary className="flex min-h-16 list-none items-center justify-between gap-4 pt-1">
                <span className="text-lg font-bold">{c.name}</span>
                <span className="text-ash">
                  {c.count === 0 ? "بدون منتجات" : `المنتجات: ${c.count}`}
                  <span className="ms-5 text-black underline underline-offset-4 group-open:hidden">تعديل</span>
                  <span className="ms-5 hidden text-black underline underline-offset-4 group-open:inline">إغلاق</span>
                </span>
              </summary>
              <div className="max-w-xl pb-8">
                <ActionForm key={c.image ?? ""} action={saveCategory.bind(null, c.id)} submit="حفظ الفئة" pendingText="جارٍ الحفظ…">
                  <ImagePicker name="image" initial={c.image ? [c.image] : []} max={1} />
                  <Field label="اسم الفئة">
                    <input name="name" required maxLength={60} defaultValue={c.name} className="field" />
                  </Field>
                </ActionForm>
                <div className="mt-4 -ms-2">
                  <DeleteButton
                    action={deleteCategory.bind(null, c.id)}
                    title={`حذف فئة «${c.name}»؟`}
                    note={c.count ? `تبقى منتجاتها (${c.count}) في الموقع لكن بدون فئة.` : "لا توجد منتجات في هذه الفئة."}
                  />
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <section className="mt-12 max-w-xl">
        <h2 className="mb-5 text-2xl">إضافة فئة</h2>
        <ActionForm key={cats.length} action={saveCategory.bind(null, null)} submit="إضافة الفئة" pendingText="جارٍ الإضافة…">
          <ImagePicker name="image" initial={[]} max={1} />
          <Field label="اسم الفئة">
            <input name="name" required maxLength={60} className="field" />
          </Field>
        </ActionForm>
      </section>
    </>
  );
}
