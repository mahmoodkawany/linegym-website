import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/action-form";
import { ContactList, Socials } from "@/components/contact-links";
import { WhatsApp } from "@/components/icons";
import { getProduct, getSettings } from "@/lib/data";
import { waLink } from "@/lib/format";
import { sendMessage } from "./actions";

export const metadata: Metadata = { title: "اتصل بنا" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const [{ product }, s] = await Promise.all([searchParams, getSettings()]);
  const p = product ? await getProduct(Number(product)) : null;
  return (
    <div className="grid lg:grid-cols-2">
      <section className="bg-black px-5 py-14 text-white md:py-20 lg:pe-16 lg:ps-[max(40px,calc((100vw-1280px)/2+40px))]">
        <h1 className="text-4xl md:text-6xl">اتصل بنا</h1>
        <p className="mt-4 max-w-md text-lg text-smoke">اسأل عن جهاز، أو اطلب مساعدة في الاختيار.</p>
        <ContactList s={s} className="mt-8" />
        {s.whatsapp && (
          <a href={waLink(s.whatsapp, "مرحباً لاين جم، عندي استفسار.")} target="_blank" rel="noopener noreferrer" className="btn mt-6 bg-neon text-black hover:bg-white">
            <WhatsApp className="size-6 -translate-y-0.5" />
            راسلنا على واتساب
          </a>
        )}
        <div className="mt-8">
          <Socials s={s} />
        </div>
      </section>
      <section className="px-5 py-14 md:py-20 lg:ps-16 lg:pe-[max(40px,calc((100vw-1280px)/2+40px))]">
        <h2 className="mb-7 text-3xl">أرسل رسالة</h2>
        <ActionForm action={sendMessage} submit="إرسال الرسالة" pendingText="جارٍ الإرسال…" resetOnSuccess>
          <Field label="الاسم">
            <input name="name" required maxLength={80} autoComplete="name" className="field" />
          </Field>
          <Field label="رقم الهاتف">
            <input name="phone" type="tel" required dir="ltr" autoComplete="tel" className="field text-right" />
          </Field>
          <Field label="الرسالة">
            <textarea name="body" required rows={6} maxLength={2000} defaultValue={p ? `أريد طلب: ${p.name}\n` : ""} className="field" />
          </Field>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        </ActionForm>
      </section>
    </div>
  );
}
