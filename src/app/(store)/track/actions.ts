"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

export type TrackState = { error: string };

function readDigits(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "");
}

export async function trackOrder(
  _previous: TrackState,
  form: FormData,
): Promise<TrackState> {
  const orderNumber = readDigits(form.get("orderNumber"));
  const phone = readDigits(form.get("phone"));

  if (!orderNumber || orderNumber.length > 12) {
    return { error: "اكتبي رقم الطلب، مثل 1001." };
  }
  if (phone.length < 9 || phone.length > 15) {
    return { error: "اكتبي رقم الموبايل اللي طلبتي فيه." };
  }

  const { data, error } = await supabase.rpc("find_order", {
    p_order_number: Number(orderNumber),
    p_phone: phone,
  });

  if (error) {
    console.error("Order lookup failed:", error);
    return { error: "ما قدرنا نفتش هلأ. جربي كمان مرة بعد شوي." };
  }
  if (data === "locked") {
    return { error: "انجربت أرقام كثيرة لهالطلب. جربي بعد ساعة، أو احكي معنا." };
  }
  // The same answer for a wrong number and a wrong phone, so it gives no hints
  if (!data) {
    return { error: "ما لقينا طلب بهالمعلومات. تأكدي من الرقمين." };
  }
  redirect(`/order/${data}`);
}
