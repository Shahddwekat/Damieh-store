import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { CouponKind } from "@/lib/money";
import type { OrderStatus } from "@/lib/order-status";
import { createAdminClient } from "@/lib/supabase-server";

// Every dashboard page and action starts here
export const requireAdmin = cache(async () => {
  const supabase = await createAdminClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login");

  return supabase;
});

export type OrderListItem = {
  id: string;
  order_number: number;
  status: OrderStatus;
  customer_name: string;
  region_name: string;
  city: string;
  total: number;
  created_at: string;
};

export const ordersPerPage = 30;

export async function getOrders(status: OrderStatus | undefined, page: number) {
  const supabase = await requireAdmin();
  const first = (page - 1) * ordersPerPage;

  // One extra row tells us if there is a next page
  let query = supabase
    .from("orders")
    .select(
      "id, order_number, status, customer_name, region_name, city, total, created_at",
    )
    .order("created_at", { ascending: false })
    .range(first, first + ordersPerPage);
  if (status) query = query.eq("status", status);

  const { data, error } = await query.overrideTypes<
    OrderListItem[],
    { merge: false }
  >();
  if (error) throw new Error(`Could not load orders: ${error.message}`);

  return {
    orders: data.slice(0, ordersPerPage),
    hasNextPage: data.length > ordersPerPage,
  };
}

export type OrderDetails = OrderListItem & {
  phone: string;
  alternative_phone: string | null;
  address: string;
  landmark: string | null;
  notes: string | null;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  coupon_code: string | null;
  coupon_kind: CouponKind | null;
  coupon_value: number | null;
  // Set when the customer's details were erased
  erased_at: string | null;
  order_items: {
    id: number;
    variant_id: number | null;
    product_name: string;
    color_name: string | null;
    size: string | null;
    unit_price: number;
    quantity: number;
  }[];
};

export async function getOrder(id: string) {
  const supabase = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, customer_name, phone, alternative_phone,
       region_name, city, address, landmark, notes, subtotal, delivery_fee,
       discount, coupon_code, coupon_kind, coupon_value, total, created_at, erased_at,
       order_items (id, variant_id, product_name, color_name, size, unit_price, quantity)`,
    )
    .eq("id", id)
    .order("id", { referencedTable: "order_items" })
    .maybeSingle()
    .overrideTypes<OrderDetails, { merge: false }>();

  if (error) throw new Error(`Could not load the order: ${error.message}`);
  if (!data) notFound();
  return data;
}

export function formatDay(value: string) {
  return new Intl.DateTimeFormat("ar-u-nu-latn", {
    dateStyle: "medium",
    timeZone: "Asia/Hebron",
  }).format(new Date(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("ar-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Hebron",
  }).format(new Date(value));
}
