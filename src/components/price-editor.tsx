"use client";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/types";

export function PriceEditor({ price, name, action }: { price: number; name: string; action: (fd: FormData) => Promise<ActionResult> }) {
  const [value, setValue] = useState(String(price));
  const [msg, setMsg] = useState<ActionResult>(null);
  const [pending, start] = useTransition();
  const changed = value !== String(price);
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await action(fd).catch(() => ({ ok: false, message: "لم يُحفظ" }));
          setMsg(r);
          if (r?.ok) setValue(String(Number(value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, ""))));
        });
      }}
    >
      <input name="price" value={value} inputMode="numeric" dir="ltr" aria-label={`سعر ${name} بالدينار`} onChange={(e) => { setValue(e.target.value); setMsg(null); }} className="field min-h-11 w-32 py-1 text-right font-bold" />
      <span>د.ع</span>
      {changed && (
        <button disabled={pending} className="min-h-11 bg-black px-4 pt-1 font-bold text-white hover:bg-neon hover:text-black">
          حفظ
        </button>
      )}
      <span role="status" className={msg?.ok ? "font-bold" : "text-red-700"}>{msg?.message}</span>
    </form>
  );
}
