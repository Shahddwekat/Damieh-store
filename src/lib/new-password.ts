// What is wrong with a new password, or "" when it's good
export function checkNewPassword(form: FormData) {
  const password = String(form.get("password") ?? "");

  if (password.length < 10) {
    return "كلمة السر الجديدة لازم تكون 10 أحرف على الأقل.";
  }
  // Supabase reads only the first 72 bytes, and an Arabic letter takes two
  if (new TextEncoder().encode(password).length > 72) {
    return "كلمة السر الجديدة طويلة كثير.";
  }
  if (password !== form.get("repeat")) {
    return "كلمة السر الجديدة مش نفسها بالمرتين.";
  }
  return "";
}
