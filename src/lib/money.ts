// Computers count 10.1 × 3 as 30.299999999999997. This makes it 30.3.
export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export type CouponKind = "percent" | "fixed";

// Discounts are whole shekels, because customers pay in cash.
// The database has the same rule (get_discount), and it has the final word.
export function getDiscount(kind: CouponKind, value: number, subtotal: number) {
  if (kind === "fixed") return Math.min(value, subtotal);
  const cents = Math.round(subtotal * 100);
  return Math.min(Math.round((cents * value) / 10000), subtotal);
}
