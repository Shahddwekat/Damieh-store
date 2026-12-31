"use client";

import { useActionState, useState } from "react";
import { trackOrder } from "@/app/(store)/track/actions";
import FormField, { inputStyle } from "@/components/FormField";

export default function TrackForm() {
  const [state, action, isPending] = useActionState(trackOrder, { error: "" });
  // Kept here, so a wrong answer doesn't empty the fields
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <form action={action} className="mt-8 space-y-5">
      <FormField label="رقم الطلب">
        {(field) => (
          <input
            {...field}
            name="orderNumber"
            inputMode="numeric"
            autoComplete="off"
            required
            maxLength={12}
            placeholder="1001"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            className={inputStyle}
          />
        )}
      </FormField>
      <FormField label="رقم الموبايل اللي طلبتي فيه">
        {(field) => (
          <input
            {...field}
            name="phone"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            required
            maxLength={20}
            placeholder="0599123456"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={`${inputStyle} text-right`}
          />
        )}
      </FormField>
      {state.error && (
        <p role="alert" className="font-medium text-error">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full cursor-pointer rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60"
      >
        {isPending ? "عم نفتش..." : "وين طلبي؟"}
      </button>
    </form>
  );
}
