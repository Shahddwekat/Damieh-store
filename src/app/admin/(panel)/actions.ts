"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  categoriesSchema,
  couponSchema,
  deliverySchema,
  getErrors,
  orderEditSchema,
  settingsSchema,
  type CategoriesInput,
  type CouponInput,
  type DeliveryInput,
  type OrderEditInput,
  type SaveResult,
  type SettingsInput,
} from "@/lib/dashboard-schemas";
import { imageBucket } from "@/lib/images";
import { storePageSchema, type StorePageInput } from "@/lib/store-pages";
import type { z } from "zod";

// The database answers with these codes
const messages: Record<string, string> = {
  CATEGORY_HAS_PRODUCTS:
    "في قسم حذفتيه ولسا فيه منتجات. انقلي منتجاته لقسم ثاني، أو اخفيه بدل ما تحذفيه.",
  DELIVERY_CHANGED: "المناطق تغيّرت من مكان ثاني. حدّثي الصفحة وجربي كمان مرة.",
  OUT_OF_STOCK: "الكمية المطلوبة أكثر من الموجود بالمخزون.",
  ORDER_CHANGED: "الطلب تغيّر من مكان ثاني. حدّثي الصفحة وجربي كمان مرة.",
  PRODUCT_IN_ORDER:
    "هالمنتج بطلب لسا ما وصل، فما بينحذف هلأ. اخفيه، واحذفيه بعد ما يوصل الطلب.",
  PRODUCT_NOT_FOUND: "هالمنتج محذوف من قبل. حدّثي الصفحة.",
  ORDER_CLOSED: "الطلب طلع للتوصيل أو انلغى، فما بقدر يتعدّل.",
};

function invalid(error: z.ZodError): SaveResult {
  return {
    errors: getErrors(error),
    message: "في معلومات بدها تعديل، شوفي الملاحظات الحمرا.",
  };
}

function failed(error: { message: string }): SaveResult {
  if (!(error.message in messages)) console.error("Not saved:", error);
  return { message: messages[error.message] ?? "ما انحفظ التغيير. جربي كمان مرة." };
}

// Shows the change in the store and in the dashboard right away
function showChanges(): SaveResult {
  updateTag("store");
  refresh();
  return {};
}

export async function saveDelivery(input: DeliveryInput): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = deliverySchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const { error } = await supabase.rpc("save_delivery", {
    p_regions: result.data.regions,
  });
  return error ? failed(error) : showChanges();
}

export async function saveCategories(input: CategoriesInput): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = categoriesSchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const { error } = await supabase.rpc("save_categories", {
    p_categories: result.data.categories,
  });
  return error ? failed(error) : showChanges();
}

export async function saveSettings(input: SettingsInput): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = settingsSchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const settings = result.data;
  const { data: old } = await supabase
    .from("store_settings")
    .select("hero_images")
    .eq("id", 1)
    .maybeSingle();

  const { error } = await supabase
    .from("store_settings")
    .update({
      hero_title: settings.heroTitle,
      hero_text: settings.heroText,
      hero_style: settings.heroStyle,
      hero_images: settings.heroImages,
      announcement: settings.announcement || null,
      whatsapp_number: settings.whatsappNumber || null,
      instagram_url: settings.instagramUrl || null,
      tiktok_url: settings.tiktokUrl || null,
      low_stock_limit: settings.lowStockLimit,
      stale_months: settings.staleMonths,
      erase_months: settings.eraseMonths,
      register_number: settings.registerNumber || null,
    })
    .eq("id", 1);
  if (error) return failed(error);

  // Photos that are not used anymore don't take up space
  const unused = ((old?.hero_images ?? []) as string[]).filter(
    (path) => !settings.heroImages.includes(path),
  );
  if (unused.length > 0) await supabase.storage.from(imageBucket).remove(unused);
  return showChanges();
}

export async function saveStorePage(input: StorePageInput): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = storePageSchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const { slug, body, isVisible } = result.data;
  const { error } = await supabase
    .from("store_pages")
    .update({ body, is_visible: isVisible })
    .eq("slug", slug);
  return error ? failed(error) : showChanges();
}

export async function addCoupon(input: CouponInput): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = couponSchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const coupon = result.data;
  const { error } = await supabase.from("coupons").insert({
    code: coupon.code,
    kind: coupon.kind,
    value: coupon.value,
    min_subtotal: coupon.minSubtotal ?? 0,
    max_uses: coupon.maxUses,
    ends_on: coupon.endsOn,
  });

  // 23505 means the same code is already in the table
  if (error?.code === "23505") {
    return { errors: { code: "هالكود موجود من قبل" }, message: "اختاري كود ثاني." };
  }
  return error ? failed(error) : showChanges();
}

export async function setCouponActive(
  id: number,
  isActive: boolean,
): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("coupons")
    .update({ is_active: isActive })
    .eq("id", id);
  return error ? failed(error) : showChanges();
}

export async function deleteCoupon(id: number): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("coupons").delete().eq("id", id);
  return error ? failed(error) : showChanges();
}

export async function hideProduct(id: number): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("products")
    .update({ is_visible: false })
    .eq("id", id);
  return error ? failed(error) : showChanges();
}

export async function deleteProduct(
  id: number,
  openList = false,
): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const { data: photos, error } = await supabase.rpc("delete_product", {
    p_id: id,
  });
  if (error) return failed(error);

  if (photos?.length > 0) {
    await supabase.storage.from(imageBucket).remove(photos);
  }
  if (!openList) return showChanges();

  updateTag("store");
  redirect("/admin/products");
}

export async function eraseOldCustomers(): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("erase_old_customers");
  if (error) return failed(error);

  refresh();
  return {};
}

export async function updateOrder(
  orderId: string,
  input: OrderEditInput,
): Promise<SaveResult> {
  const supabase = await requireAdmin();
  const result = orderEditSchema.safeParse(input);
  if (!result.success) return invalid(result.error);

  const { error } = await supabase.rpc("update_order", {
    p_order_id: orderId,
    p_details: result.data.details,
    p_items: result.data.items,
  });
  if (error) return failed(error);

  updateTag("store");
  redirect(`/admin/orders/${orderId}`);
}
