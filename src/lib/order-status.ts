export const orderStatuses = {
  new: "جديد",
  confirmed: "مؤكد",
  shipped: "مع التوصيل",
  delivered: "وصل",
  cancelled: "ملغي",
} as const;

export type OrderStatus = keyof typeof orderStatuses;

// After it ships, the paper with the courier can't change anymore
export function canEditOrder(status: OrderStatus) {
  return status === "new" || status === "confirmed";
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && Object.hasOwn(orderStatuses, value);
}
