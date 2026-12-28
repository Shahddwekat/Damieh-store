"use server";

import { updateTag } from "next/cache";
import { orderSchema, type OrderInput } from "@/lib/checkout-schema";
import { supabase } from "@/lib/supabase";
import type { Coupon } from "@/lib/types";

type OrderResult =
  | { orderId: string }
  | { error: string; isCouponProblem?: boolean };

// The database answers with these codes, and the customer sees these messages
const messages: Record<string, string> = {
  OUT_OF_STOCK: "في منتج بسلتك خلصت كميته أو تغيّرت. راجعي السلة وجربي مرة ثانية.",
  PRICE_CHANGED: "تغيّر سعر منتج أو التوصيل. راجعي المجموع الجديد وأكدي مرة ثانية.",
  REGION_UNAVAILABLE: "التوصيل لهالمنطقة مش متاح حالياً.",
  TOO_MANY_ORDERS: "وصلنا كذا طلب من هالرقم. تواصلي معنا لنساعدك.",
  COUPON_INVALID: "كود الخصم ما عاد يشتغل، وشلناه من الطلب. راجعي المجموع وأكدي مرة ثانية.",
  INVALID_ORDER: "في معلومة ناقصة أو مش صحيحة. راجعي الطلب.",
};

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  const order = orderSchema.safeParse(input);
  if (!order.success) return { error: messages.INVALID_ORDER };

  const { requestId, customer, items, coupon, expectedTotal } = order.data;

  const { data, error } = await supabase.rpc("place_order", {
    p_request_id: requestId,
    p_customer: customer,
    p_items: items,
    p_expected_total: expectedTotal,
    p_coupon: coupon ?? null,
  });

  // Stock or prices may have changed, so the site loads them again
  if (!error || error.message in messages) updateTag("store");

  if (error) {
    if (!(error.message in messages)) console.error("Order failed:", error);
    return {
      error: messages[error.message] ?? "ما قدرنا نبعت الطلب. جربي كمان مرة بعد شوي.",
      isCouponProblem: error.message === "COUPON_INVALID",
    };
  }

  return { orderId: data as string };
}

export async function checkCoupon(
  code: string,
): Promise<{ coupon: Coupon } | { error: string }> {
  const { data, error } = await supabase.rpc("check_coupon", {
    p_code: String(code).slice(0, 30),
  });

  if (error) {
    console.error("Coupon check failed:", error);
    return { error: "ما قدرنا نفحص الكود. جربي كمان مرة." };
  }
  if (!data) return { error: "هالكود مش صحيح أو خلص." };
  return { coupon: data as Coupon };
}
