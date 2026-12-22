import type { Metadata } from "next";
import { saveHome } from "@/app/admin/actions";
import { ActionForm } from "@/components/action-form";
import { ImagePicker } from "@/components/image-picker";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "صور الرئيسية" };

export default async function AdminHome() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <>
      <h1 className="mb-8 text-4xl">صور الصفحة الرئيسية</h1>
      <ActionForm action={saveHome} submit="حفظ الصور" pendingText="جارٍ الحفظ…" className="grid gap-10">
        <section>
          <h2 className="text-xl">الصورة الرئيسية</h2>
          <p className="mb-3 text-ash">صورة عريضة داكنة، والجهاز في جهتها اليسرى لأن العنوان يظهر على اليمين.</p>
          <ImagePicker key={s.heroImage} name="heroImage" initial={[s.heroImage]} max={1} wide />
        </section>
        <section>
          <h2 className="mb-3 text-xl">صورة قسم معلومات المتجر</h2>
          <ImagePicker key={s.storeImage} name="storeImage" initial={[s.storeImage]} max={1} wide />
        </section>
      </ActionForm>
      <p className="mt-10 text-ash">صور الفئات تُعدّل من صفحة «الفئات»، وصور المنتجات من صفحة كل منتج.</p>
    </>
  );
}
