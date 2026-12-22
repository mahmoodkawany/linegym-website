import type { Metadata } from "next";
import { changePassword } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/action-form";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "كلمة المرور" };

export default async function AdminAccount() {
  await requireAdmin();
  return (
    <div className="max-w-md">
      <h1 className="mb-8 text-4xl">تغيير كلمة المرور</h1>
      <ActionForm action={changePassword} submit="تغيير كلمة المرور" pendingText="جارٍ الحفظ…" resetOnSuccess>
        <Field label="كلمة المرور الحالية">
          <input name="current" type="password" required dir="ltr" autoComplete="current-password" className="field text-right" />
        </Field>
        <Field label="كلمة المرور الجديدة" hint="8 أحرف على الأقل">
          <input name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" className="field text-right" />
        </Field>
        <Field label="تأكيد كلمة المرور الجديدة">
          <input name="confirm" type="password" required dir="ltr" autoComplete="new-password" className="field text-right" />
        </Field>
      </ActionForm>
    </div>
  );
}
