"use client";
import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/types";

/** نموذج موحّد: يعرض حالة الحفظ ورسالة النتيجة، ويحتفظ بما كتبه المستخدم إذا حدث خطأ */
export function ActionForm({
  action,
  submit,
  pendingText,
  resetOnSuccess = false,
  className = "grid gap-5",
  buttonClass = "btn bg-black text-white hover:bg-neon hover:text-black",
  children,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  submit: string;
  pendingText: string;
  resetOnSuccess?: boolean;
  className?: string;
  buttonClass?: string;
  children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult>(null);
  const form = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={form}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const fd = new FormData(e.currentTarget);
        start(async () => {
          try {
            const r = await action(fd);
            setResult(r);
            if (r?.ok && resetOnSuccess) form.current?.reset();
          } catch (err) {
            // إعادة التوجيه بعد الحفظ تمر من هنا ويجب أن تكمل طريقها
            if (typeof (err as { digest?: unknown })?.digest === "string" && String((err as { digest: string }).digest).startsWith("NEXT_")) throw err;
            setResult({ ok: false, message: "تعذّر الاتصال بالخادم. تحقق من الإنترنت ثم حاول مجدداً." });
          }
        });
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button className={buttonClass} disabled={pending}>
          {pending ? pendingText : submit}
        </button>
        <p role="status" className={`font-bold ${result ? (result.ok ? "border-s-8 border-neon ps-3" : "text-red-700") : ""}`}>
          {!pending && result?.message}
        </p>
      </div>
    </form>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[15px] text-ash">{hint}</span>}
    </label>
  );
}
