import type { Metadata } from "next";
import { saveContact } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/action-form";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "بيانات الاتصال" };

export default async function AdminContact() {
  await requireAdmin();
  const s = await getSettings();
  const ltr = "field text-right";
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">بيانات الاتصال</h1>
      <p className="mt-2 mb-8 text-ash">الحقل الفارغ لا يظهر في الموقع.</p>
      <ActionForm action={saveContact} submit="حفظ البيانات" pendingText="جارٍ الحفظ…">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="رقم الهاتف">
            <input name="phone" type="tel" dir="ltr" defaultValue={s.phone} className={ltr} />
          </Field>
          <Field label="رقم واتساب" hint="تصل إليه طلبات المنتجات.">
            <input name="whatsapp" type="tel" dir="ltr" defaultValue={s.whatsapp} className={ltr} />
          </Field>
        </div>
        <Field label="عنوان المتجر">
          <input name="address" maxLength={200} defaultValue={s.address} className="field" />
        </Field>
        <Field label="رابط الموقع على خرائط Google">
          <input name="mapUrl" dir="ltr" defaultValue={s.mapUrl} className={ltr} />
        </Field>
        <Field label="أوقات العمل">
          <input name="hours" maxLength={200} defaultValue={s.hours} className="field" />
        </Field>
        <Field label="رابط إنستغرام">
          <input name="instagram" dir="ltr" defaultValue={s.instagram} className={ltr} />
        </Field>
        <Field label="رابط فيسبوك">
          <input name="facebook" dir="ltr" defaultValue={s.facebook} className={ltr} />
        </Field>
        <Field label="رابط تيك توك">
          <input name="tiktok" dir="ltr" defaultValue={s.tiktok} className={ltr} />
        </Field>
      </ActionForm>
    </div>
  );
}
