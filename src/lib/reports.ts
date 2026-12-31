import { requireAdmin } from "@/lib/admin";
import { roundMoney } from "@/lib/money";
import type { OrderStatus } from "@/lib/order-status";

export type SoldOrder = {
  id: string;
  number: number;
  // The day it arrived, like 2027-01-31
  day: string;
  // Empty after the customer's details were erased
  customer: string;
  region: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  items: {
    name: string;
    color: string | null;
    size: string | null;
    price: number;
    quantity: number;
  }[];
};

export type OtherOrder = {
  id: string;
  number: number;
  // The day it was made
  day: string;
  customer: string;
  status: OrderStatus;
  total: number;
};

type SalesReport = {
  firstMonth: string | null;
  orders: SoldOrder[];
  others: OtherOrder[];
};

export const erasedName = "انمسح الاسم";

// Months are written like 2027-01
export function getCurrentMonth() {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Hebron",
  }).format(new Date());
}

export function readMonth(value: string | null | undefined) {
  const current = getCurrentMonth();
  return value && /^20\d\d-(0[1-9]|1[0-2])$/.test(value) && value <= current
    ? value
    : current;
}

export function formatMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  return `شهر ${month} سنة ${year}`;
}

// From the newest month back to the first order
export function getMonths(firstMonth: string | null) {
  const months = [getCurrentMonth()];
  while (firstMonth && months[months.length - 1] > firstMonth) {
    const [year, month] = months[months.length - 1].split("-").map(Number);
    months.push(
      month === 1
        ? `${year - 1}-12`
        : `${year}-${String(month - 1).padStart(2, "0")}`,
    );
  }
  return months;
}

export async function getSalesReport(month: string) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.rpc("get_sales_report", {
    p_month: `${month}-01`,
  });
  if (error) throw new Error(`Could not load the report: ${error.message}`);

  const report = data as SalesReport;
  const sum = (field: "subtotal" | "discount" | "deliveryFee" | "total") =>
    roundMoney(report.orders.reduce((total, order) => total + order[field], 0));

  return {
    ...report,
    totals: {
      orders: report.orders.length,
      pieces: report.orders
        .flatMap((order) => order.items)
        .reduce((total, item) => total + item.quantity, 0),
      sales: roundMoney(sum("subtotal") - sum("discount")),
      subtotal: sum("subtotal"),
      discount: sum("discount"),
      deliveryFee: sum("deliveryFee"),
      total: sum("total"),
    },
  };
}

export type OldCustomers = {
  count: number;
  months: string[];
};

export async function getOldCustomers() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.rpc("get_old_customers");
  if (error) throw new Error(`Could not load old orders: ${error.message}`);
  return data as OldCustomers;
}
