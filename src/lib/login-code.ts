// The same as "Email OTP length" in Supabase
export const codeLength = 8;

// A code from an email, typed with English or Arabic digits
export function readCode(value: unknown) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "");
}
