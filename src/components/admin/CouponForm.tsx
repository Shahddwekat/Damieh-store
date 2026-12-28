"use client";

import { useState, type FormEvent } from "react";
import { addCoupon } from "@/app/admin/(panel)/actions";
import SaveBar from "@/components/admin/SaveBar";
import { useSave } from "@/components/admin/useSave";
import FormField, { inputStyle } from "@/components/FormField";
import { toNumber } from "@/lib/dashboard-schemas";
import type { CouponKind } from "@/lib/money";

const emptyCoupon = {
  code: "",
  kind: "percent" as CouponKind,
  value: "",
  minSubtotal: "",
  maxUses: "",
  endsOn: "",
};

export default function CouponForm() {
  const saving = useSave();
  const [values, setValues] = useState(emptyCoupon);

  // Connects one input to its value
  function bind(name: keyof typeof values) {
    return {
      value: values[name],
      onChange: (event: { target: { value: string } }) => {
        saving.clearSaved();
        setValues((current) => ({ ...current, [name]: event.target.value }));
      },
      className: inputStyle,
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saving.save(
      () =>
        addCoupon({
          code: values.code,
          kind: values.kind,
          value: toNumber(values.value) ?? NaN,
          minSubtotal: toNumber(values.minSubtotal),
          maxUses: toNumber(values.maxUses),
          endsOn: values.endsOn || null,
        }),
      () => setValues(emptyCoupon),
    );
  }

  const { errors } = saving;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-6 rounded-lg border border-ink/10 bg-surface p-5 md:p-6"
    >
      <h2 className="text-xl font-bold">كوبون جديد</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-3">
        <FormField label="الكود" error={errors.code}>
          {(field) => (
            <input
              {...field}
              {...bind("code")}
              dir="ltr"
              placeholder="EID10"
              autoComplete="off"
              className={`${inputStyle} uppercase placeholder:text-right`}
            />
          )}
        </FormField>
        <FormField label="نوع الخصم" error={errors.kind}>
          {(field) => (
            <select {...field} {...bind("kind")}>
              <option value="percent">نسبة %</option>
              <option value="fixed">مبلغ ₪</option>
            </select>
          )}
        </FormField>
        <FormField
          label={values.kind === "percent" ? "النسبة (%)" : "المبلغ (₪)"}
          error={errors.value}
        >
          {(field) => (
            <input {...field} {...bind("value")} type="number" min={0} step="any" inputMode="decimal" />
          )}
        </FormField>
        <FormField label="أقل قيمة للطلب (₪)" optional error={errors.minSubtotal}>
          {(field) => (
            <input {...field} {...bind("minSubtotal")} type="number" min={0} step="any" inputMode="decimal" />
          )}
        </FormField>
        <FormField label="كم مرة بيشتغل" optional error={errors.maxUses}>
          {(field) => (
            <input {...field} {...bind("maxUses")} type="number" min={1} inputMode="numeric" />
          )}
        </FormField>
        <FormField label="آخر يوم" optional error={errors.endsOn}>
          {(field) => <input {...field} {...bind("endsOn")} type="date" />}
        </FormField>
      </div>
      <SaveBar saving={saving} label="ضيفي الكوبون" />
    </form>
  );
}
