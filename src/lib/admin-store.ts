import { requireAdmin } from "@/lib/admin";
import type { CouponKind } from "@/lib/money";
import type { StorePage } from "@/lib/store-pages";
import type { HeroStyle } from "@/lib/types";

export type Dashboard = {
  newOrders: number;
  toShip: number;
  weekSales: number;
  weekOrders: number;
  monthSales: number;
  monthOrders: number;
  topProducts: { name: string; quantity: number }[];
  lowStock: {
    productId: number;
    name: string;
    color: string | null;
    size: string | null;
    stock: number;
  }[];
};

export async function getDashboard() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.rpc("get_dashboard");
  if (error) throw new Error(`Could not load the dashboard: ${error.message}`);
  return data as Dashboard;
}

export type StaleProduct = {
  id: number;
  name: string;
  price: number;
  salePrice: number | null;
  image: string | null;
  // Empty when nobody ever bought it
  lastSold: string | null;
};

export async function getStaleProducts() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.rpc("get_stale_products");
  if (error) throw new Error(`Could not load old products: ${error.message}`);
  return data as StaleProduct[];
}

export type AdminRegion = {
  id: number;
  name: string;
  fee: number | null;
  estimated_time: string | null;
  is_enabled: boolean;
  delivery_cities: { name: string; fee: number | null }[];
};

export async function getAdminRegions() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("delivery_regions")
    .select("id, name, fee, estimated_time, is_enabled, delivery_cities (name, fee)")
    .order("sort_order")
    .order("name", { referencedTable: "delivery_cities" })
    .overrideTypes<AdminRegion[], { merge: false }>();

  if (error) throw new Error(`Could not load delivery: ${error.message}`);
  return data;
}

export type AdminCategoryDetails = {
  id: number;
  name: string;
  is_visible: boolean;
  product_categories: { product_id: number }[];
};

export async function getAdminCategoryDetails() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, is_visible, product_categories (product_id)")
    .order("sort_order")
    .overrideTypes<AdminCategoryDetails[], { merge: false }>();

  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data;
}

export type AdminSettings = {
  hero_title: string;
  hero_text: string;
  hero_style: HeroStyle;
  hero_images: string[];
  announcement: string | null;
  whatsapp_number: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  low_stock_limit: number;
  stale_months: number;
  erase_months: number;
  register_number: string | null;
};

export async function getAdminSettings() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("store_settings")
    .select(
      `hero_title, hero_text, hero_style, hero_images, announcement,
       whatsapp_number, instagram_url, tiktok_url, low_stock_limit,
       stale_months, erase_months, register_number`,
    )
    .single()
    .overrideTypes<AdminSettings, { merge: false }>();

  if (error) throw new Error(`Could not load settings: ${error.message}`);
  return data;
}

export type AdminStorePage = StorePage & { is_visible: boolean };

export async function getAdminStorePages() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("store_pages")
    .select("slug, title, body, is_visible")
    .order("sort_order")
    .overrideTypes<AdminStorePage[], { merge: false }>();

  if (error) throw new Error(`Could not load the pages: ${error.message}`);
  return data;
}

export type AdminCoupon = {
  id: number;
  code: string;
  kind: CouponKind;
  value: number;
  min_subtotal: number;
  max_uses: number | null;
  used: number;
  ends_on: string | null;
  is_active: boolean;
};

export async function getAdminCoupons() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("coupons")
    .select(
      "id, code, kind, value, min_subtotal, max_uses, used, ends_on, is_active",
    )
    .order("created_at", { ascending: false })
    .overrideTypes<AdminCoupon[], { merge: false }>();

  if (error) throw new Error(`Could not load coupons: ${error.message}`);
  return data;
}

export type SellableProduct = {
  id: number;
  name: string;
  price: number;
  sale_price: number | null;
  made_to_order: boolean;
  is_visible: boolean;
  product_variants: {
    id: number;
    color_name: string | null;
    size: string | null;
    stock: number;
  }[];
};

// Every product with its options, to choose from when editing an order
export async function getSellableProducts() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, price, sale_price, made_to_order, is_visible,
       product_variants (id, color_name, size, stock)`,
    )
    .order("name")
    .order("sort_order", { referencedTable: "product_variants" })
    .overrideTypes<SellableProduct[], { merge: false }>();

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data;
}
