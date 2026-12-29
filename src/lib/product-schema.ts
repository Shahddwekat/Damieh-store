import { z } from "zod";

const money = "اكتبي رقم أكبر من صفر";

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "اكتبي اسم المنتج").max(100, "الاسم طويل"),
    description: z.string().trim().max(2000, "الوصف طويل"),
    material: z.string().trim().max(100, "النص طويل"),
    price: z.number(money).positive(money).max(99999, "السعر كبير"),
    salePrice: z.number(money).positive(money).nullable(),
    madeToOrder: z.boolean(),
    isVisible: z.boolean(),
    optionType: z.enum(["size", "model"]),
    categoryIds: z.array(z.number()).min(1, "اختاري قسم واحد على الأقل"),
    images: z.array(z.string()).max(8, "8 صور كحد أقصى"),
    variants: z
      .array(
        z.object({
          id: z.number().nullable(),
          color: z.string().trim().max(40).nullable(),
          hex: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
          size: z.string().trim().max(40).nullable(),
          stock: z.int("اكتبي الكمية").min(0, "الكمية ما بتكون أقل من صفر").max(99999),
          originalStock: z.int(),
        }),
      )
      .min(1, "ضيفي لون أو مقاس واحد على الأقل")
      .max(300, "الخيارات كثيرة"),
  })
  .superRefine((product, context) => {
    const fail = (path: string, message: string) =>
      context.addIssue({ code: "custom", path: [path], message });

    if (product.salePrice !== null && product.salePrice >= product.price) {
      fail("salePrice", "سعر الخصم لازم يكون أقل من السعر الأصلي");
    }
    if (product.isVisible && product.images.length === 0) {
      fail("images", "ضيفي صورة، أو احفظي المنتج مخفي لحد ما تجهز");
    }

    // The form fills every color with every size, so only a repeated name
    // can make two options the same
    const options = product.variants.map((item) =>
      JSON.stringify([item.color, item.size]),
    );
    if (new Set(options).size < options.length) {
      fail("variants", "في لونين أو خيارين إلهم نفس الاسم");
    }
  });

export type ProductInput = z.input<typeof productSchema>;
export type ProductErrors = Partial<Record<keyof ProductInput, string>>;

// Keeps the first message of each field
export function getProductErrors(error: z.ZodError): ProductErrors {
  const errors: ProductErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof ProductInput;
    errors[field] ??= issue.message;
  }
  return errors;
}
