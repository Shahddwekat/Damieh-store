"use client";

import { useActionState, type FormEvent } from "react";
import { updateOrderStatus } from "@/app/admin/actions";
import { inputStyle } from "@/components/FormField";
import { orderStatuses, type OrderStatus } from "@/lib/order-status";

type OrderStatusFormProps = {
  orderId: string;
  status: OrderStatus;
};

export default function OrderStatusForm({
  orderId,
  status,
}: OrderStatusFormProps) {
  const [state, action, isPending] = useActionState(updateOrderStatus, {
    error: "",
  });

  // Cancelling can't be undone, so it asks first
  function confirmCancel(event: FormEvent<HTMLFormElement>) {
    const next = new FormData(event.currentTarget).get("status");
    if (
      next === "cancelled" &&
      !window.confirm(
        "متأكدة بدك تلغي الطلب؟ القطع بترجع للمخزون، وما بتقدري تتراجعي.",
      )
    ) {
      event.preventDefault();
    }
  }

  if (status === "cancelled") {
    return (
      <p className="mt-3 text-muted">الطلب ملغي، والقطع رجعت للمخزون.</p>
    );
  }

  return (
    <form action={action} onSubmit={confirmCancel} className="mt-1">
      <input type="hidden" name="orderId" value={orderId} />
      <select
        key={status}
        name="status"
        aria-label="حالة الطلب"
        defaultValue={status}
        className={inputStyle}
      >
        {Object.entries(orderStatuses).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      {state.error && (
        <p role="alert" className="mt-2 font-medium text-error">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-3 min-h-12 w-full rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60"
      >
        {isPending ? "عم نحفظ..." : "احفظي الحالة"}
      </button>
    </form>
  );
}
