import { z } from "zod";

// Accepts Arabic digits, spaces and dashes, and keeps only what matters
function cleanPhone(value: string) {
  return value
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[^\d+]/g, "")
    .replace(/^00/, "+");
}

const phonePattern = /^(\+?97[02]|0)5\d{8}$/;
const phoneMessage = "اكتبي رقم موبايل صحيح، مثل 0599123456";

// The same rules run in the browser and again on the server
export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "اكتبي اسمك الكامل").max(80, "الاسم طويل"),
  phone: z.string().transform(cleanPhone).pipe(z.string().regex(phonePattern, phoneMessage)),
  alternativePhone: z
    .string()
    .transform(cleanPhone)
    .pipe(z.union([z.literal(""), z.string().regex(phonePattern)], phoneMessage)),
  regionId: z.string().min(1, "اختاري منطقة التوصيل"),
  city: z.string().trim().min(2, "اكتبي اسم المدينة أو القرية").max(60, "الاسم طويل"),
  address: z.string().trim().min(5, "اكتبي العنوان بالتفصيل").max(300, "العنوان طويل"),
  landmark: z.string().trim().max(150, "النص طويل"),
  notes: z.string().trim().max(500, "الملاحظات طويلة"),
});

export const orderSchema = z.object({
  requestId: z.uuid(),
  customer: checkoutSchema,
  items: z
    .array(
      z.object({
        slug: z.string(),
        color: z.string().optional(),
        size: z.string().optional(),
        quantity: z.int().min(1).max(99),
      }),
    )
    .min(1)
    .max(50),
  coupon: z.string().max(30).optional(),
  expectedTotal: z.number().min(0),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type OrderInput = z.input<typeof orderSchema>;
