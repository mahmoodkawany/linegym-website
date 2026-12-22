import type { Metadata } from "next";
import { saveAbout } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/action-form";
import { ImagePicker } from "@/components/image-picker";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "تعديل من نحن" };

export default async function AdminAbout() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 text-4xl">صفحة من نحن</h1>
      <ActionForm action={saveAbout} submit="حفظ الصفحة" pendingText="جارٍ الحفظ…">
        <ImagePicker key={s.aboutImage} name="aboutImage" initial={[s.aboutImage]} max={1} wide />
        <Field label="العنوان">
          <input name="aboutTitle" required maxLength={120} defaultValue={s.aboutTitle} className="field" />
        </Field>
        <Field label="النص" hint="اترك سطراً فارغاً بين الفقرات.">
          <textarea name="aboutBody" required rows={12} maxLength={6000} defaultValue={s.aboutBody} className="field" />
        </Field>
      </ActionForm>
    </div>
  );
}
