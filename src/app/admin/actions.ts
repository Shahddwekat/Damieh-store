"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { readCode } from "@/lib/login-code";
import { isOrderStatus } from "@/lib/order-status";
import { supabase as publicClient } from "@/lib/supabase";
import { createAdminClient } from "@/lib/supabase-server";

export type FormState = { error: string };

export type LoginState = FormState & {
  // Set when the password was right and a code is on its way
  email?: string;
  // Changes with every new code, to start the waiting time again
  sentAt?: number;
};

const notAdmin = "هالحساب ما إله صلاحية يفتح لوحة التحكم.";

// Only sends the email. Typing the code is what logs in.
async function sendCode(email: string): Promise<LoginState> {
  const { error } = await publicClient.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  const state = { email, sentAt: Date.now() };
  if (!error) return { ...state, error: "" };

  console.error("The login code was not sent:", error);
  return {
    ...state,
    error:
      error.code === "over_email_send_rate_limit"
        ? "ما بقدر نبعت كود جديد هلأ. إذا وصلك كود من شوي استعمليه، أو جربي بعد دقيقة."
        : "ما قدرنا نبعت الكود على الإيميل. جربي بعد شوي.",
  };
}

export async function login(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const supabase = await createAdminClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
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

  const { data: answer, error: stepError } =
    await supabase.rpc("start_admin_login");
  if (answer === "ok") redirect("/admin");

  // The password alone doesn't stay logged in
  await supabase.auth.signOut({ scope: "local" });
  if (answer === "code") return sendCode(email);

  if (stepError) console.error("Login failed:", stepError);
  return {
    error: stepError ? "ما قدرنا نسجّل الدخول. جربي بعد شوي." : notAdmin,
  };
}

export async function resendCode(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  return sendCode(String(form.get("email") ?? ""));
}

export async function checkCode(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const token = readCode(form.get("code"));
  if (token.length < 6) return { error: "اكتبي الكود كامل." };

  const supabase = await createAdminClient();
  const { error } = await supabase.auth.verifyOtp({
    email: String(form.get("email") ?? ""),
    token,
    type: "email",
  });
  if (error) {
    return {
      error:
        error.code === "otp_expired"
          ? "الكود غلط أو خلص وقته."
          : "ما قدرنا نفحص الكود. جربي بعد شوي.",
    };
  }

  const { data: isDone } = await supabase.rpc("finish_admin_login");
  if (!isDone) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "مر وقت طويل. ارجعي واكتبي كلمة السر من جديد." };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createAdminClient();
  await supabase.rpc("end_admin_login");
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
