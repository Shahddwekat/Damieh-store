export type Category = {
  slug: string;
  name: string;
};

export type ProductColor = {
  name: string;
  hex: string;
};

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
  material?: string;
  colors?: ProductColor[];
  sizes?: string[];
  // For made-to-order products, stock is the most a customer can order at once
  stock: number;
  madeToOrder: boolean;
  variants?: ProductVariant[];
};

export type StoreSettings = {
  heroTitle: string;
  heroText: string;
  announcement: string;
  whatsappNumber: string;
  instagramUrl: string;
  tiktokUrl: string;
};
