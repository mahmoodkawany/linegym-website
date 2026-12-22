"use client";
import { useRef, useTransition } from "react";
import type { ActionResult } from "@/lib/types";

export function DeleteButton({ action, title, note }: { action: () => Promise<ActionResult>; title: string; note: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" onClick={() => dlg.current?.showModal()} className="min-h-11 px-2 font-medium text-red-700 underline-offset-4 hover:underline">
        حذف
      </button>
      <dialog ref={dlg} className="m-auto w-[min(440px,calc(100vw-40px))] border-t-8 border-neon bg-white p-7 text-start backdrop:bg-black/70">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-2 text-ash">{note}</p>
        <div className="mt-6 flex gap-3">
          <button type="button" disabled={pending} className="btn bg-red-700 text-white hover:bg-red-800" onClick={() => start(async () => { await action(); dlg.current?.close(); })}>
            {pending ? "جارٍ الحذف…" : "حذف"}
          </button>
          <button type="button" className="btn border-2 border-black" onClick={() => dlg.current?.close()}>
            إلغاء
          </button>
        </div>
      </dialog>
    </>
  );
}
