"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { imageBucket } from "@/lib/images";
import {
  getProductErrors,
  productSchema,
  type ProductErrors,
  type ProductInput,
} from "@/lib/product-schema";

type SaveResult = { errors?: ProductErrors; message: string };

export async function saveProduct(
  id: number | null,
  input: ProductInput,
): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const product = productSchema.safeParse(input);

  if (!product.success) {
    return {
      errors: getProductErrors(product.error),
      message: "في معلومات بدها تعديل.",
    };
  }

  const { data: oldImages } = id
    ? await supabase.from("product_images").select("path").eq("product_id", id)
    : { data: [] };

  const { error } = await supabase.rpc("save_product_with_type", {
    p_id: id,
    p_product: product.data,
  });

  if (error) {
    console.error("Product was not saved:", error);
    return { message: "ما انحفظ المنتج. جربي كمان مرة." };
  }

  // Photos that are not used anymore don't take up space
  const unused = (oldImages ?? [])
    .map((image: { path: string }) => image.path)
    .filter((path) => !product.data.images.includes(path));
  if (unused.length > 0) await supabase.storage.from(imageBucket).remove(unused);

  updateTag("store");
  redirect("/admin/products");
}
