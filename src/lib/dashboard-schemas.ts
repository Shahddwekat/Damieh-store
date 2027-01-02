import { z } from "zod";
import { checkoutSchema } from "@/lib/checkout-schema";

// What a dashboard action answers. Nothing inside means it was saved.
export type SaveResult = {
  errors?: Record<string, string>;
  message?: string;
};

// Keeps the first message of each field, under a name like "regions.0.fee"
export function getErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[issue.path.join(".")] ??= issue.message;
  }
  return errors;
}

// Text from a number field. An empty field gives null.
export function toNumber(text: string) {
  return text.trim() === "" ? null : Number(text);
}

// Marks every name that already appeared higher in the list
function markRepeated(
  items: { name: string }[],
  context: z.RefinementCtx,
  path: (string | number)[],
) {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (seen.has(item.name)) {
      context.addIssue({
        code: "custom",
        path: [...path, index, "name"],
        message: "هالاسم مكرر",
      });
    }
    seen.add(item.name);
  });
}

const fee = z
  .number("اكتبي رقم")
  .min(0, "السعر ما بكون أقل من صفر")
  .max(9999, "السعر كبير");

export const deliverySchema = z
  .object({
    regions: z
      .array(
        z.object({
          id: z.number().nullable(),
          name: z.string().trim().min(2, "اكتبي اسم المنطقة").max(60, "الاسم طويل"),
          fee: fee.nullable(),
          estimatedTime: z.string().trim().max(60, "النص طويل"),
          isEnabled: z.boolean(),
          cities: z
            .array(
              z.object({
                name: z.string().trim().min(2, "اكتبي اسم المدينة").max(60, "الاسم طويل"),
                fee: fee.nullable(),
              }),
            )
            .max(300),
        }),
      )
      .max(50),
  })
  .superRefine(({ regions }, context) => {
    markRepeated(regions, context, ["regions"]);
    regions.forEach((region, index) => {
      markRepeated(region.cities, context, ["regions", index, "cities"]);
      if (region.isEnabled && region.fee === null) {
        context.addIssue({
          code: "custom",
          path: ["regions", index, "fee"],
          message: "اكتبي السعر، أو صفر للتوصيل المجاني",
        });
      }
    });
  });

export type DeliveryInput = z.input<typeof deliverySchema>;

export const categoriesSchema = z
  .object({
    categories: z
      .array(
        z.object({
          id: z.number().nullable(),
          name: z.string().trim().min(2, "اكتبي اسم القسم").max(25, "الاسم طويل"),
          isVisible: z.boolean(),
        }),
      )
      .max(30),
  })
  .superRefine(({ categories }, context) =>
    markRepeated(categories, context, ["categories"]),
  );

export type CategoriesInput = z.input<typeof categoriesSchema>;

const link = z
  .string()
  .trim()
  .max(300, "الرابط طويل")
  .refine(
    (value) => value === "" || /^https:\/\/\S+\.\S+$/.test(value),
    "انسخي الرابط كامل، بيبدأ بـ https",
  );

export const settingsSchema = z.object({
  heroTitle: z.string().trim().min(2, "اكتبي العنوان").max(80, "العنوان طويل"),
  heroText: z.string().trim().min(2, "اكتبي النص").max(250, "النص طويل"),
  heroStyle: z.enum(["charms", "case", "photos"]),
  heroImages: z
    .array(z.string().regex(/^[\w-]+\.jpg$/, "ارفعي الصورة كمان مرة"))
    .max(5, "5 صور كحد أقصى"),
  announcement: z.string().trim().max(120, "النص طويل"),
  // Kept the way WhatsApp links need it: only digits, with the country code
  whatsappNumber: z
    .string()
    .transform((value) =>
      value
        .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
        .replace(/\D/g, "")
        .replace(/^00/, ""),
    )
    .refine(
      (value) => value === "" || /^[1-9]\d{7,14}$/.test(value),
      "اكتبي الرقم مع المقدمة، مثل 970599123456",
    ),
  registerNumber: z.string().trim().max(40, "الرقم طويل"),
  instagramUrl: link,
  tiktokUrl: link,
  staleMonths: z
    .int("اكتبي رقم")
    .min(1, "شهر واحد على الأقل")
    .max(24, "24 شهر كحد أقصى"),
  eraseMonths: z
    .int("اكتبي رقم")
    .min(1, "شهر واحد على الأقل")
    .max(120, "120 شهر كحد أقصى"),
  lowStockLimit: z
    .int("اكتبي رقم")
    .min(0, "الرقم ما بكون أقل من صفر")
    .max(100, "الرقم كبير"),
}).refine(
  (settings) =>
    settings.heroStyle !== "photos" || settings.heroImages.length > 0,
  { path: ["heroImages"], message: "ارفعي صورة وحدة على الأقل" },
);

export type SettingsInput = z.input<typeof settingsSchema>;

const positive = "اكتبي رقم أكبر من صفر";

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,20}$/, "من 3 لـ 20 حرف إنجليزي أو رقم، بدون فراغات"),
    kind: z.enum(["percent", "fixed"]),
    value: z.number(positive).positive(positive).max(9999, "الرقم كبير"),
    minSubtotal: fee.nullable(),
    maxUses: z.int("اكتبي رقم صحيح").min(1, positive).max(99999, "الرقم كبير").nullable(),
    endsOn: z.iso.date("اختاري تاريخ").nullable(),
  })
  .refine(
    (coupon) =>
      coupon.kind === "fixed" ||
      (coupon.value <= 100 && Number.isInteger(coupon.value)),
    { path: ["value"], message: "النسبة رقم صحيح من 1 لـ 100" },
  );

export type CouponInput = z.input<typeof couponSchema>;

// The same rules as the checkout, but the fee can be changed by hand
export const orderEditSchema = z.object({
  details: checkoutSchema.omit({ regionId: true }).extend({
    regionName: z.string().min(1, "اختاري المنطقة"),
    deliveryFee: fee,
  }),
  items: z
    .array(
      z.object({
        id: z.number().nullable(),
        variantId: z.number().nullable(),
        quantity: z.int("اكتبي الكمية").min(1, "الكمية من 1 وفوق").max(99, "الكمية كبيرة"),
      }),
    )
    .min(1, "لازم يضل منتج واحد على الأقل. إذا الزبونة ما بدها إشي، ألغي الطلب.")
    .max(50, "المنتجات كثيرة"),
});

export type OrderEditInput = z.input<typeof orderEditSchema>;
