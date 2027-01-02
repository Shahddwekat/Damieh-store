import { cacheLife, cacheTag } from "next/cache";
import { sortModels } from "@/lib/phone-models";
import type { StorePage } from "@/lib/store-pages";
import { supabase } from "@/lib/supabase";
import type {
  Catalog,
  Category,
  DeliveryRegion,
  HeroStyle,
  OptionType,
  OrderSummary,
  Product,
  StoreSettings,
} from "@/lib/types";

// The shape of one product as it arrives from the database
type ProductRow = {
  slug: string;
  name: string;
  description: string;
  material: string | null;
  price: number;
  sale_price: number | null;
  made_to_order: boolean;
  option_type: OptionType;
  product_categories: { categories: { slug: string } | null }[];
  product_images: { path: string }[];
  product_variants: {
    id: number;
    color_name: string | null;
    color_hex: string | null;
    size: string | null;
    stock: number;
  }[];
};

// Turns a database row into the shape the pages use
function toProduct(row: ProductRow): Product {
  const colors = new Map<string, string>();
  const sizes = new Set<string>();

  for (const variant of row.product_variants) {
    if (variant.color_name) {
      colors.set(variant.color_name, variant.color_hex ?? "#ffffff");
    }
    if (variant.size) sizes.add(variant.size);
  }

  const sizeNames =
    row.option_type === "model" ? sortModels([...sizes]) : [...sizes];
  const hasOptions = colors.size > 0 || sizes.size > 0;

  return {
    slug: row.slug,
    name: row.name,
    price: row.sale_price ?? row.price,
    oldPrice: row.sale_price ? row.price : undefined,
    description: row.description,
    material: row.material ?? undefined,
    categories: row.product_categories.flatMap((link) =>
      link.categories ? [link.categories.slug] : [],
    ),
    images: row.product_images.map((image) => image.path),
    colors:
      colors.size > 0
        ? Array.from(colors, ([name, hex]) => ({ name, hex }))
        : undefined,
    sizes: sizes.size > 0 ? sizeNames : undefined,
    optionType: row.option_type,
    stock: row.product_variants.reduce((sum, item) => sum + item.stock, 0),
    madeToOrder: row.made_to_order,
    variants: hasOptions
      ? row.product_variants.map((variant) => ({
          id: variant.id,
          color: variant.color_name ?? undefined,
          size: variant.size ?? undefined,
          stock: variant.stock,
        }))
      : undefined,
  };
}

// Pages keep a copy of the data and ask the database again after a minute.
// The "store" tag will let the dashboard refresh the site immediately.
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase
    .from("products")
    .select(
      `slug, name, description, material, price, sale_price, made_to_order,
       option_type,
       product_categories (categories (slug)),
       product_images (path),
       product_variants (id, color_name, color_hex, size, stock)`,
    )
    .eq("is_visible", true)
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "product_variants" })
    .order("sort_order", { referencedTable: "product_images" })
    .overrideTypes<ProductRow[], { merge: false }>();

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return { products: data.map(toProduct), loadedAt: Date.now() };
}

export async function getProducts() {
  return (await getCatalog()).products;
}

export async function getProduct(slug: string) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase
    .from("categories")
    .select("slug, name")
    .eq("is_visible", true)
    .order("sort_order")
    .overrideTypes<Category[], { merge: false }>();

  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data;
}

export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase
    .from("store_settings")
    .select(
      "hero_title, hero_text, hero_style, hero_images, announcement, whatsapp_number, instagram_url, tiktok_url, register_number",
    )
    .single();

  if (error) throw new Error(`Could not load settings: ${error.message}`);

  return {
    heroTitle: data.hero_title,
    heroText: data.hero_text,
    heroStyle: data.hero_style as HeroStyle,
    heroImages: data.hero_images,
    announcement: data.announcement ?? "",
    whatsappNumber: data.whatsapp_number ?? "",
    instagramUrl: data.instagram_url ?? "",
    tiktokUrl: data.tiktok_url ?? "",
    registerNumber: data.register_number ?? "",
  };
}

// Only the pages that are finished and visible
export async function getStorePages(): Promise<StorePage[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase
    .from("store_pages")
    .select("slug, title, body")
    .eq("is_visible", true)
    .order("sort_order")
    .overrideTypes<StorePage[], { merge: false }>();

  if (error) throw new Error(`Could not load the pages: ${error.message}`);
  return data;
}

type RegionRow = {
  id: number;
  name: string;
  fee: number;
  estimated_time: string | null;
  delivery_cities: { name: string; fee: number | null; is_enabled: boolean }[];
};

export async function getDeliveryRegions(): Promise<DeliveryRegion[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase
    .from("delivery_regions")
    .select("id, name, fee, estimated_time, delivery_cities (name, fee, is_enabled)")
    .eq("is_enabled", true)
    .order("sort_order")
    .order("name", { referencedTable: "delivery_cities" })
    .overrideTypes<RegionRow[], { merge: false }>();

  if (error) throw new Error(`Could not load delivery: ${error.message}`);

  return data.map((region) => ({
    id: region.id,
    name: region.name,
    fee: region.fee,
    estimatedTime: region.estimated_time ?? undefined,
    cities: region.delivery_cities
      .filter((city) => city.is_enabled)
      .map((city) => ({ name: city.name, fee: city.fee ?? undefined })),
  }));
}

// The checkout shows the code box only when some coupon works
export async function getHasCoupons(): Promise<boolean> {
  "use cache";
  cacheLife("minutes");
  cacheTag("store");

  const { data, error } = await supabase.rpc("has_coupons");
  if (error) throw new Error(`Could not check coupons: ${error.message}`);
  return Boolean(data);
}

// Never cached: each order belongs to one customer
export async function getOrderSummary(id: string): Promise<OrderSummary | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data, error } = await supabase.rpc("get_order_summary", {
    p_order_id: id,
  });

  if (error) throw new Error(`Could not load the order: ${error.message}`);
  return data as OrderSummary | null;
}
