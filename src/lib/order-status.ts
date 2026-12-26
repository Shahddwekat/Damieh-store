export const orderStatuses = {
  new: "جديد",
  confirmed: "مؤكد",
  shipped: "مع التوصيل",
  delivered: "وصل",
  cancelled: "ملغي",
} as const;

export type OrderStatus = keyof typeof orderStatuses;

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && Object.hasOwn(orderStatuses, value);
}
