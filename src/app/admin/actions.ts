"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isOrderStatus } from "@/lib/order-status";
import { createAdminClient } from "@/lib/supabase-server";

export type FormState = { error: string };

export async function login(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });

  if (error) {
    return {
      error:
        error.code === "invalid_credentials"
          ? "الإيميل أو كلمة السر غلط."
          : "ما قدرنا نسجّل الدخول. جربي بعد شوي.",
    };
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "هالحساب ما إله صلاحية يفتح لوحة التحكم." };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createAdminClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function updateOrderStatus(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const supabase = await requireAdmin();
  const status = form.get("status");
  if (!isOrderStatus(status)) return { error: "اختاري حالة الطلب." };

  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: String(form.get("orderId") ?? ""),
    p_status: status,
  });

  if (error) {
    return {
      error:
        error.message === "ORDER_CANCELLED"
          ? "الطلب ملغي، ما بقدر يتغيّر."
          : "ما انحفظ التغيير. جربي كمان مرة.",
    };
  }

  // A cancelled order puts its pieces back in stock
  if (status === "cancelled") updateTag("store");
  refresh();
  return { error: "" };
}
