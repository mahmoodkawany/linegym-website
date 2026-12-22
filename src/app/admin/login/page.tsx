import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ActionForm, Field } from "@/components/action-form";
import { Logo } from "@/components/logo";
import { currentAdmin, hasAdmin, needsSetupCode } from "@/lib/auth";
import { createFirstAdmin, login } from "../actions";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage() {
  await connection();
  if (await currentAdmin()) redirect("/admin");
  const setup = !(await hasAdmin());
  return (
    <main className="grid min-h-dvh place-items-center bg-black p-5">
      <div className="w-full max-w-md border-t-8 border-neon bg-white p-7 sm:p-10">
        <Logo className="text-2xl [&_path]:fill-black" />
        <h1 className="mt-6 mb-6 text-3xl">{setup ? "إنشاء حساب المدير" : "تسجيل دخول المدير"}</h1>
        {setup && <p className="-mt-3 mb-6 text-ash">تظهر هذه الصفحة مرة واحدة. اختر بيانات الدخول واحفظها عندك.</p>}
        <ActionForm key={String(setup)} action={setup ? createFirstAdmin : login} submit={setup ? "إنشاء الحساب" : "دخول"} pendingText="لحظة…">
          {setup && needsSetupCode() && (
            <Field label="رمز التفعيل" hint="القيمة SETUP_CODE في إعدادات الاستضافة.">
              <input name="code" required dir="ltr" autoComplete="off" className="field text-right" />
            </Field>
          )}
          <Field label="اسم المستخدم">
            <input name="username" required dir="ltr" autoComplete="username" autoCapitalize="none" className="field text-right" />
          </Field>
          <Field label="كلمة المرور" hint={setup ? "8 أحرف على الأقل" : undefined}>
            <input name="password" type="password" required dir="ltr" minLength={setup ? 8 : undefined} autoComplete={setup ? "new-password" : "current-password"} className="field text-right" />
          </Field>
          {setup && (
            <Field label="تأكيد كلمة المرور">
              <input name="confirm" type="password" required dir="ltr" autoComplete="new-password" className="field text-right" />
            </Field>
          )}
        </ActionForm>
      </div>
    </main>
  );
}
