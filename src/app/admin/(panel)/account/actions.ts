"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { readCode } from "@/lib/login-code";
import { createPublicClient } from "@/lib/supabase";

export type PasswordState = { error: string };

export type EmailState = {
  error: string;
  // The address that is waiting for its code
  newEmail?: string;
  // Which of the two codes comes next
  step?: "new" | "old";
  isDone?: boolean;
};

const connectionError = "ما قدرنا نغيّره هلأ. جربي بعد شوي.";

async function getEmail() {
  const supabase = await requireAdmin();
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? "";
}

// Logs in on the side, so an open dashboard isn't enough to change the login
async function checkPassword(email: string, password: string) {
  const client = createPublicClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  return { client, error };
}

function getPasswordError(error: AuthError) {
  return error.code === "invalid_credentials"
    ? "كلمة السر الحالية غلط."
    : connectionError;
}

export async function changePassword(
  _previous: PasswordState,
  form: FormData,
): Promise<PasswordState> {
  const supabase = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const password = String(form.get("password") ?? "");

  if (password.length < 10) {
    return { error: "كلمة السر الجديدة لازم تكون 10 أحرف على الأقل." };
  }
  // Supabase reads only the first 72 bytes, and an Arabic letter takes two
  if (new TextEncoder().encode(password).length > 72) {
    return { error: "كلمة السر الجديدة طويلة كثير." };
  }
  if (password !== form.get("repeat")) {
    return { error: "كلمة السر الجديدة مش نفسها بالمرتين." };
  }

  const { client, error } = await checkPassword(await getEmail(), current);
  if (error) return { error: getPasswordError(error) };

  const { error: changeError } = await client.auth.updateUser({
    password,
    current_password: current,
  });
  if (changeError) {
    await client.auth.signOut({ scope: "local" });
    if (changeError.code === "same_password") {
      return { error: "هاي نفس كلمة السر القديمة." };
    }
    if (changeError.code === "weak_password") {
      return { error: "كلمة السر الجديدة سهلة. اختاري وحدة أصعب." };
    }
    console.error("The password was not changed:", changeError);
    return { error: connectionError };
  }

  // Every device logs in again, with the new password
  await supabase.rpc("end_admin_login");
  await client.auth.signOut({ scope: "global" });
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login?changed=1");
}

export async function changeEmail(
  _previous: EmailState,
  form: FormData,
): Promise<EmailState> {
  const email = await getEmail();
  const result = z.email().safeParse(String(form.get("email") ?? "").trim());
  if (!result.success) return { error: "اكتبي الإيميل الجديد صح." };

  const newEmail = result.data.toLowerCase();
  if (newEmail === email) return { error: "هاد نفس الإيميل الحالي." };

  const { client, error } = await checkPassword(
    email,
    String(form.get("current") ?? ""),
  );
  if (error) return { error: getPasswordError(error) };

  // Nothing changes yet: Supabase sends a code to each address first
  const { error: changeError } = await client.auth.updateUser({
    email: newEmail,
  });
  await client.auth.signOut({ scope: "local" });
  if (!changeError) return { error: "", newEmail, step: "new" };

  if (changeError.code === "email_exists") {
    return { error: "هالإيميل مستعمل لحساب ثاني." };
  }
  if (changeError.code === "over_email_send_rate_limit") {
    return { error: "انبعت كود من شوي. جربي بعد دقيقة." };
  }
  console.error("The email was not changed:", changeError);
  return {
    error: "ما قدرنا نبعت الكود. تأكدي من الإيميل، أو جربي بعد شوي.",
  };
}

export async function confirmEmail(
  previous: EmailState,
  form: FormData,
): Promise<EmailState> {
  const email = await getEmail();
  const newEmail = String(form.get("newEmail") ?? "");
  const step = form.get("step") === "old" ? "old" : "new";
  const token = readCode(form.get("code"));
  if (token.length < 6) return { ...previous, error: "اكتبي الكود كامل." };

  // On the side too: a good code logs in, and the dashboard already is
  const client = createPublicClient();
  const { data, error } = await client.auth.verifyOtp({
    email: step === "new" ? newEmail : email,
    token,
    type: "email_change",
  });
  if (data.session) await client.auth.signOut({ scope: "local" });

  if (error) {
    return {
      ...previous,
      error:
        error.code === "otp_expired"
          ? "الكود غلط أو خلص وقته."
          : "ما قدرنا نفحص الكود. جربي بعد شوي.",
    };
  }

  // Asks Supabase again, instead of guessing from its answer
  const supabase = await requireAdmin();
  const { data: now } = await supabase.auth.getUser();
  if (now.user?.email === newEmail) {
    refresh();
    return { error: "", newEmail, isDone: true };
  }
  if (step === "new") return { error: "", newEmail, step: "old" };
  return { ...previous, error: "ما كمل التغيير. ارجعي وابدئي من جديد." };
}
