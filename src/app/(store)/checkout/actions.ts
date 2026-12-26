"use server";

import { updateTag } from "next/cache";
import { orderSchema, type OrderInput } from "@/lib/checkout-schema";
import { supabase } from "@/lib/supabase";

type OrderResult = { orderId: string } | { error: string };

// The database answers with these codes, and the customer sees these messages
const messages: Record<string, string> = {
  OUT_OF_STOCK: "في منتج بسلتك خلصت كميته أو تغيّرت. راجعي السلة وجربي مرة ثانية.",
  PRICE_CHANGED: "تغيّر سعر منتج أو التوصيل. راجعي المجموع الجديد وأكدي مرة ثانية.",
  REGION_UNAVAILABLE: "التوصيل لهالمنطقة مش متاح حالياً.",
  TOO_MANY_ORDERS: "وصلنا كذا طلب من هالرقم. تواصلي معنا لنساعدك.",
  INVALID_ORDER: "في معلومة ناقصة أو مش صحيحة. راجعي الطلب.",
};

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  const order = orderSchema.safeParse(input);
  if (!order.success) return { error: messages.INVALID_ORDER };

  const { requestId, customer, items, expectedTotal } = order.data;

  const { data, error } = await supabase.rpc("place_order", {
    p_request_id: requestId,
    p_customer: customer,
    p_items: items,
    p_expected_total: expectedTotal,
  });

  // Stock or prices may have changed, so the site loads them again
  if (!error || error.message in messages) updateTag("store");

  if (error) {
    if (!(error.message in messages)) console.error("Order failed:", error);
    return {
      error: messages[error.message] ?? "ما قدرنا نبعت الطلب. جربي كمان مرة بعد شوي.",
    };
  }

  return { orderId: data as string };
}
