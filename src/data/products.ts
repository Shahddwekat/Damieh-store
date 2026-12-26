export type ProductColor = {
  name: string;
  hex: string;
};

export type ProductVariant = {
  id: string;
  color?: string;
  size?: string;
  stock: number;
};

export type Product = {
  slug: string;
  name: string;
  price: number;
  description: string;
  categories: string[];
  material?: string;
  colors?: ProductColor[];
  sizes?: string[];
  // For made-to-order products, stock is the most a customer can order at once
  stock: number;
  madeToOrder?: boolean;
  variants?: ProductVariant[];
};

// Sample products, newest first: they will come from the database later
export const products: Product[] = [
  {
    slug: "phone-case",
    categories: ["phone-cases"],
    name: "كفر موبايل",
    price: 50,
    description: "وصف تجريبي: كفر بيحمي موبايلك وبحلّيه.",
    stock: 6,
  },

  {
    slug: "crochet-bag",
    categories: ["crochet", "bags"],
    name: "حقيبة كروشيه",
    price: 60,
    description: "وصف تجريبي: حقيبة كروشيه شغل إيد.",
    colors: [
      { name: "بيج", hex: "#e6d0b8" },
      { name: "أحمر", hex: "#c81e2b" },
    ],
    stock: 10,
    madeToOrder: true,
    variants: [
      { id: "crochet-bag-beige", color: "بيج", stock: 5 },
      { id: "crochet-bag-red", color: "أحمر", stock: 5 },
    ],
  },

  {
    slug: "pearl-earrings",
    categories: ["accessories"],
    name: "أقراط لؤلؤ",
    price: 10,
    description: "وصف تجريبي: أقراط ناعمة بتلبق مع كل طلعة.",
    stock: 5,
  },

  {
    slug: "dainty-ring",
    categories: ["accessories"],
    name: "خاتم ناعم",
    price: 20,
    description: "وصف تجريبي: خاتم بسيط لكل يوم.",
    material: "مادة تجريبية",

    colors: [
      { name: "ذهبي", hex: "#d4af37" },
      { name: "فضي", hex: "#c0c0c0" },
    ],

    sizes: ["6", "7", "8"],

    stock: 15,

    variants: [
      {
        id: "ring-gold-6",
        color: "ذهبي",
        size: "6",
        stock: 3,
      },
      {
        id: "ring-gold-7",
        color: "ذهبي",
        size: "7",
        stock: 2,
      },
      {
        id: "ring-gold-8",
        color: "ذهبي",
        size: "8",
        stock: 0,
      },
      {
        id: "ring-silver-6",
        color: "فضي",
        size: "6",
        stock: 5,
      },
      {
        id: "ring-silver-7",
        color: "فضي",
        size: "7",
        stock: 1,
      },
      {
        id: "ring-silver-8",
        color: "فضي",
        size: "8",
        stock: 4,
      },
    ],
  },

  {
    slug: "satin-hair-tie",
    categories: ["accessories"],
    name: "ربطة شعر ساتان",
    price: 30,
    description: "وصف تجريبي: ربطة ساتان ناعمة على الشعر.",

    colors: [
      { name: "أحمر", hex: "#c81e2b" },
      { name: "بيج", hex: "#e6d0b8" },
      { name: "بني", hex: "#6b3e2e" },
    ],

    stock: 8,

    variants: [
      {
        id: "hair-tie-red",
        color: "أحمر",
        stock: 3,
      },
      {
        id: "hair-tie-beige",
        color: "بيج",
        stock: 5,
      },
      {
        id: "hair-tie-brown",
        color: "بني",
        stock: 0,
      },
    ],
  },

   {
    slug: "mini-bag",
    categories: ["bags"],
    name: "حقيبة صغيرة",
    price: 40,
    description: "وصف تجريبي: حقيبة صغيرة للأساسيات.",
    stock: 0,
  },
];
