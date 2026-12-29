import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { OptionType } from "@/lib/types";

export type AdminCategory = { id: number; name: string };

export type AdminProductListItem = {
  id: number;
  name: string;
  price: number;
  sale_price: number | null;
  is_visible: boolean;
  made_to_order: boolean;
  product_variants: { stock: number }[];
  product_images: { path: string }[];
};

export type AdminProduct = Omit<
  AdminProductListItem,
  "product_variants"
> & {
  description: string;
  material: string | null;
  option_type: OptionType;
  product_categories: { category_id: number }[];
  product_variants: {
    id: number;
    color_name: string | null;
    color_hex: string | null;
    size: string | null;
    stock: number;
  }[];
};

export async function getAdminProducts() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, price, sale_price, is_visible, made_to_order,
       product_variants (stock), product_images (path)`,
    )
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "product_images" })
    .overrideTypes<AdminProductListItem[], { merge: false }>();

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data;
}

export async function getAdminProduct(id: string) {
  const supabase = await requireAdmin();
  if (!/^\d{1,15}$/.test(id)) notFound();

  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, description, material, price, sale_price, is_visible,
       made_to_order, option_type, product_categories (category_id),
       product_variants (id, color_name, color_hex, size, stock),
       product_images (path)`,
    )
    .eq("id", id)
    .order("sort_order", { referencedTable: "product_variants" })
    .order("sort_order", { referencedTable: "product_images" })
    .maybeSingle()
    .overrideTypes<AdminProduct, { merge: false }>();

  if (error) throw new Error(`Could not load the product: ${error.message}`);
  if (!data) notFound();
  return data;
}

export async function getAdminCategories() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("sort_order")
    .overrideTypes<AdminCategory[], { merge: false }>();

  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data;
}
