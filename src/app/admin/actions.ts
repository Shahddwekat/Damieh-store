"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { codeLength, readCode } from "@/lib/login-code";
import { checkNewPassword } from "@/lib/new-password";
import { isOrderStatus } from "@/lib/order-status";
import { createPublicClient, supabase as publicClient } from "@/lib/supabase";
import { createAdminClient } from "@/lib/supabase-server";

export type FormState = { error: string; isCodeWrong?: boolean };

export type LoginState = FormState & {
  // Set when the password was right and a code is on its way
  email?: string;
  // Changes with every new code, to start the waiting time again
  sentAt?: number;
};

const notAdmin = "هالحساب ما إله صلاحية يدخل على الإدارة.";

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

function getCodeError(code: string | undefined) {
  return code === "otp_expired"
    ? "الكود غلط أو خلص وقته."
    : "ما قدرنا نفحص الكود. جربي بعد شوي.";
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

export async function requestCode(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  return sendCode(String(form.get("email") ?? "").trim());
}

export async function checkCode(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const token = readCode(form.get("code"));
  if (token.length < codeLength) return { error: "اكتبي الكود كامل." };

  const supabase = await createAdminClient();
  const { error } = await supabase.auth.verifyOtp({
    email: String(form.get("email") ?? ""),
    token,
    type: "email",
  });
  if (error) return { error: getCodeError(error.code), isCodeWrong: true };

  const { data: isDone } = await supabase.rpc("finish_admin_login");
  if (!isDone) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "مر وقت طويل. ارجعي واكتبي كلمة السر من جديد." };
  }
  redirect("/admin");
}

// For a forgotten password: the code proves who she is
export async function resetPassword(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  const token = readCode(form.get("code"));

  // Checked first, because a code works only once
  if (token.length < codeLength) return { error: "اكتبي الكود كامل." };
  const passwordError = checkNewPassword(form);
  if (passwordError) return { error: passwordError };

  const supabase = await createAdminClient();
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });
  if (error) return { error: getCodeError(error.code), isCodeWrong: true };

  const { error: changeError } = await supabase.auth.updateUser({ password });
  // Her old password after all: nothing to change, and it's right
  if (changeError && changeError.code !== "same_password") {
    console.error("The password was not reset:", changeError);
    await supabase.auth.signOut({ scope: "local" });
    return {
      error:
        changeError.code === "weak_password"
          ? "كلمة السر الجديدة سهلة. اطلبي كود جديد واختاري وحدة أصعب."
          : "ما قدرنا نغيّر كلمة السر. اطلبي كود جديد وجربي.",
    };
  }

  // The same two steps as every login: the new password, then the code that
  // was just used. So nobody has to wait for a second email.
  const side = createPublicClient();
  await side.auth.signInWithPassword({ email, password });
  const { data: answer } = await side.rpc("start_admin_login");
  await side.auth.signOut({ scope: "local" });

  const isDone =
    answer === "ok" ||
    (answer === "code" && (await supabase.rpc("finish_admin_login")).data);
  if (!isDone) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin/login?changed=1");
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
