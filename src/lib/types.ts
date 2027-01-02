import type { CouponKind } from "@/lib/money";
import type { OrderStatus } from "@/lib/order-status";

export type Category = {
  slug: string;
  name: string;
};

export type ProductColor = {
  name: string;
  hex: string;
};

export type OptionType = "size" | "model";

export type ProductVariant = {
  id: number;
  color?: string;
  size?: string;
  stock: number;
};

export type Product = {
  slug: string;
  name: string;
  // What the customer pays now
  price: number;
  // The price before the discount, only when there is one
  oldPrice?: number;
  description: string;
  categories: string[];
  // Paths in storage, the main photo first
  images: string[];
  material?: string;
  colors?: ProductColor[];
  sizes?: string[];
  // What the "sizes" are: real sizes, or phone models
  optionType: OptionType;
  // For made-to-order products, stock is the most a customer can order at once
  stock: number;
  madeToOrder: boolean;
  variants?: ProductVariant[];
};

// All products, and when they were read from the database
export type Catalog = {
  products: Product[];
  loadedAt: number;
};

export type HeroStyle = "charms" | "case" | "photos";

export type StoreSettings = {
  heroTitle: string;
  heroText: string;
  // What the homepage shows beside the text
  heroStyle: HeroStyle;
  // Paths in storage, used by the "photos" look
  heroImages: string[];
  announcement: string;
  whatsappNumber: string;
  instagramUrl: string;
  tiktokUrl: string;
  registerNumber: string;
};

export type DeliveryRegion = {
  id: number;
  name: string;
  fee: number;
  estimatedTime?: string;
  // When empty, the customer types her city and pays the region's fee
  cities: { name: string; fee?: number }[];
};

export type Coupon = {
  code: string;
  kind: CouponKind;
  value: number;
  minSubtotal: number;
};

export type OrderSummary = {
  orderNumber: number;
  status: OrderStatus;
  createdAt: string;
  // When the order reached each status, if it did
  statusTimes: Partial<Record<OrderStatus, string>>;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  items: {
    name: string;
    color: string | null;
    size: string | null;
    price: number;
    quantity: number;
  }[];
};
