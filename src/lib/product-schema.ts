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
      .min(1, "ضيفي خيار واحد على الأقل"),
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

    // The product page asks for a color and a size, so every row needs both
    // or neither
    const { variants } = product;
    const colors = variants.filter((item) => item.color).length;
    const sizes = variants.filter((item) => item.size).length;

    if (colors > 0 && colors < variants.length) {
      fail("variants", "اكتبي اللون بكل الأسطر، أو اتركيه فاضي بكلهم");
    } else if (sizes > 0 && sizes < variants.length) {
      fail("variants", "اكتبي المقاس بكل الأسطر، أو اتركيه فاضي بكلهم");
    } else if (variants.length > 1 && colors === 0 && sizes === 0) {
      fail("variants", "اكتبي اللون أو المقاس لكل سطر");
    } else {
      const options = variants.map((item) => `${item.color}|${item.size}`);
      if (new Set(options).size < options.length) {
        fail("variants", "في سطرين إلهم نفس اللون والمقاس");
      }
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
