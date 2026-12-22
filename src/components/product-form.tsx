"use client";
import { useState } from "react";
import type { ActionResult, Category, Product } from "@/lib/types";
import { ActionForm, Field } from "./action-form";
import { ImagePicker } from "./image-picker";

export function ProductForm({ product: p, categories, action }: { product?: Product; categories: Category[]; action: (fd: FormData) => Promise<ActionResult> }) {
  const [specs, setSpecs] = useState(() => (p?.specs.length ? p.specs : [{ label: "", value: "" }]).map((s, key) => ({ ...s, key })));
  return (
    <ActionForm action={action} submit={p ? "حفظ التعديلات" : "إضافة المنتج"} pendingText="جارٍ الحفظ…" className="grid gap-7">
      <fieldset>
        <legend className="mb-1.5 font-bold">صور المنتج (من صورة إلى ثلاث صور)</legend>
        <ImagePicker name="images" initial={p?.images ?? []} max={3} />
      </fieldset>
      <Field label="اسم المنتج">
        <input name="name" required maxLength={150} defaultValue={p?.name} className="field" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="السعر بالدينار العراقي">
          <input name="price" required inputMode="numeric" dir="ltr" defaultValue={p?.price} placeholder="125000" className="field text-right" />
        </Field>
        <Field label="السعر قبل الخصم (اختياري)" hint="عند تعبئته يظهر المنتج في قسم «عروض خاصة».">
          <input name="old_price" inputMode="numeric" dir="ltr" defaultValue={p?.oldPrice ?? ""} className="field text-right" />
        </Field>
      </div>
      <Field label="الفئة">
        <select name="category" defaultValue={p?.categoryId ?? ""} className="field">
          <option value="">بدون فئة</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="الوصف">
        <textarea name="description" rows={6} maxLength={5000} defaultValue={p?.description} className="field" />
      </Field>
      <fieldset>
        <legend className="mb-1.5 font-bold">المواصفات</legend>
        <div className="grid gap-2">
          {specs.map((s, i) => (
            <div key={s.key} className="grid grid-cols-[2fr_3fr_auto] gap-2">
              <input name="spec_label" aria-label={`اسم المواصفة ${i + 1}`} placeholder="الوزن" defaultValue={s.label} maxLength={80} className="field" />
              <input name="spec_value" aria-label={`قيمة المواصفة ${i + 1}`} placeholder="20 كغم" defaultValue={s.value} maxLength={200} className="field" />
              <button type="button" className="min-h-11 px-2 text-red-700" aria-label={`إزالة المواصفة ${i + 1}`} onClick={() => setSpecs(specs.filter((x) => x !== s))}>
                إزالة
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 min-h-11 font-bold underline underline-offset-4" onClick={() => setSpecs([...specs, { label: "", value: "", key: Date.now() }])}>
          إضافة مواصفة
        </button>
      </fieldset>
      <label className="flex min-h-11 items-center gap-3 font-bold">
        <input type="checkbox" name="featured" defaultChecked={p?.featured} className="size-6 accent-black" />
        <span className="pt-1">عرضه ضمن المنتجات المميزة في الصفحة الرئيسية</span>
      </label>
    </ActionForm>
  );
}
