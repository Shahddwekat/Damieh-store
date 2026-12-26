import { orderStatuses, type OrderStatus } from "@/lib/order-status";

const styles: Record<OrderStatus, string> = {
  new: "bg-action text-white",
  confirmed: "bg-ink text-white",
  shipped: "bg-cream text-ink",
  delivered: "bg-success text-white",
  cancelled: "border border-ink/20 text-muted",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ${styles[status]}`}
    >
      {orderStatuses[status]}
    </span>
  );
}
