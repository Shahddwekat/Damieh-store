import { Check } from "lucide-react";
import type { OrderSummary } from "@/lib/types";

const steps = [
  { status: "new", label: "وصلنا طلبك" },
  { status: "confirmed", label: "تأكد وعم نجهزه" },
  { status: "shipped", label: "مع التوصيل" },
  { status: "delivered", label: "وصل" },
] as const;

function formatTime(value: string) {
  return new Intl.DateTimeFormat("ar-u-nu-latn", {
    weekday: "long",
    day: "numeric",
    month: "numeric",
    timeZone: "Asia/Hebron",
  }).format(new Date(value));
}

// Where the order is now. The dashboard changes it.
export default function OrderProgress({ order }: { order: OrderSummary }) {
  const current = steps.findIndex((step) => step.status === order.status);

  return (
    <ol className="mt-10">
      {steps.map(({ status, label }, index) => {
        const isDone = index <= current;
        const isLast = index === steps.length - 1;
        const time =
          status === "new" ? order.createdAt : order.statusTimes[status];

        return (
          <li
            key={status}
            aria-current={index === current ? "step" : undefined}
            className="flex gap-4"
          >
            {/* The circle, and the line down to the next one */}
            <div className="flex flex-col items-center">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  isDone ? "border-brand bg-brand text-white" : "border-ink/25"
                }`}
              >
                {isDone && <Check size={18} strokeWidth={3} aria-hidden="true" />}
              </span>
              {!isLast && (
                <span
                  className={`min-h-7 w-0.5 flex-1 ${
                    index < current ? "bg-brand" : "bg-ink/20"
                  }`}
                />
              )}
            </div>
            <div
              className={`flex flex-1 justify-between gap-4 pt-0.5 ${isLast ? "" : "pb-6"}`}
            >
              <span
                className={
                  index === current
                    ? "text-lg font-bold"
                    : isDone
                      ? ""
                      : "text-muted"
                }
              >
                {label}
                {isDone && <span className="sr-only"> (تم)</span>}
              </span>
              {isDone && time && (
                <time dateTime={time} className="shrink-0 text-sm text-muted">
                  {formatTime(time)}
                </time>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
