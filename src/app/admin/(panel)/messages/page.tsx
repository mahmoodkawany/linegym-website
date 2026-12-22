import type { Metadata } from "next";
import { deleteMessage, markRead } from "@/app/admin/actions";
import { DeleteButton } from "@/components/delete-button";
import { requireAdmin } from "@/lib/auth";
import { getMessages } from "@/lib/data";
import { waLink } from "@/lib/format";

export const metadata: Metadata = { title: "الرسائل" };
const when = new Intl.DateTimeFormat("ar-IQ-u-nu-latn", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Baghdad" });

export default async function AdminMessages() {
  await requireAdmin();
  const list = await getMessages();
  return (
    <>
      <h1 className="mb-6 text-4xl">رسائل نموذج الاتصال</h1>
      {list.length ? (
        <ul className="border-t border-black/15">
          {list.map((m) => (
            <li key={m.id} className={`border-b border-black/15 py-5 ${m.read ? "" : "border-s-8 border-s-neon ps-4"}`}>
              <p className="flex flex-wrap items-baseline gap-x-4">
                <b className="text-lg">{m.name}</b>
                <a dir="ltr" href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">
                  {m.phone}
                </a>
                <time className="text-[15px] text-ash">{when.format(new Date(`${m.createdAt.replace(" ", "T")}Z`))}</time>
              </p>
              <p className="mt-2 max-w-prose whitespace-pre-line break-words">{m.body}</p>
              <div className="mt-2 -ms-2 flex flex-wrap">
                <a href={waLink(m.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-bold underline-offset-4 hover:underline">
                  رد عبر واتساب
                </a>
                <form
                  action={async () => {
                    "use server";
                    await markRead(m.id);
                  }}
                >
                  <button className="min-h-11 px-2 font-medium underline-offset-4 hover:underline">{m.read ? "تحديد كغير مقروءة" : "تحديد كمقروءة"}</button>
                </form>
                <DeleteButton action={deleteMessage.bind(null, m.id)} title="حذف الرسالة؟" note={`رسالة ${m.name} تُحذف نهائياً.`} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bg-shelf px-6 py-16 text-center text-lg">لا توجد رسائل. تظهر هنا كل رسالة تُرسل من صفحة «اتصل بنا».</p>
      )}
    </>
  );
}
