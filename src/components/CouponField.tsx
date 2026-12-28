"use client";

import { useState, useTransition } from "react";
import { checkCoupon } from "@/app/(store)/checkout/actions";
import type { Coupon } from "@/lib/types";

type CouponFieldProps = {
  coupon: Coupon | null;
  subtotal: number;
  onChange: (coupon: Coupon | null) => void;
};

export default function CouponField({
  coupon,
  subtotal,
  onChange,
}: CouponFieldProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isChecking, startChecking] = useTransition();

  function apply() {
    if (!code.trim()) return;
    setError("");
    startChecking(async () => {
      try {
        const result = await checkCoupon(code);
        if ("error" in result) {
          setError(result.error);
        } else {
          onChange(result.coupon);
          setCode("");
        }
      } catch {
        setError("في مشكلة بالاتصال. جربي كمان مرة.");
      }
    });
  }

  if (coupon) {
    return (
      <div className="mt-6 border-t border-ink/15 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p>
            كود الخصم: <bdi dir="ltr" className="font-bold">{coupon.code}</bdi>
          </p>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="min-h-11 text-sm underline underline-offset-4 hover:text-action"
          >
            شيليه
          </button>
        </div>
        {subtotal < coupon.minSubtotal && (
          <p role="alert" className="text-sm font-medium text-error">
            هالكود بيشتغل للطلبات من {coupon.minSubtotal} ₪ وفوق.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-6 border-t border-ink/15 pt-4">
      <label htmlFor="coupon" className="font-medium">
        كود الخصم <span className="font-normal text-muted">(اختياري)</span>
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="coupon"
          dir="ltr"
          maxLength={30}
          autoComplete="off"
          value={code}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "coupon-error" : undefined}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            // Enter adds the code, instead of sending the whole order
            if (event.key === "Enter") {
              event.preventDefault();
              apply();
            }
          }}
          className="min-h-11 min-w-0 flex-1 rounded-md border border-ink/20 bg-surface px-3 uppercase aria-invalid:border-error"
        />
        <button
          type="button"
          disabled={isChecking}
          onClick={apply}
          className="min-h-11 rounded-md border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-white disabled:opacity-60"
        >
          {isChecking ? "لحظة..." : "ضيفيه"}
        </button>
      </div>
      {error && (
        <p
          id="coupon-error"
          role="alert"
          className="mt-1 text-sm font-medium text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
