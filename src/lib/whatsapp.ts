// WhatsApp needs the country code. A number with 970 or 972 has one way. A
// number like 059... has two: the most likely code comes first, but some people
// opened their WhatsApp with the other one.
export function getWhatsAppNumbers(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("97")) return [digits];

  const local = digits.replace(/^0/, "");
  const isPalestinian = local.startsWith("59") || local.startsWith("56");
  return isPalestinian
    ? [`970${local}`, `972${local}`]
    : [`972${local}`, `970${local}`];
}

export function getWhatsAppLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
