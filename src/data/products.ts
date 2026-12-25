export type ProductColor = {
  name: string;
  hex: string;
};

export type Product = {
  slug: string;
  name: string;
  price: number;
  description: string;
  material?: string;
  colors?: ProductColor[];
  sizes?: string[];
  stock: number;
};

// Sample products: they will come from the database later
export const products: Product[] = [
  {
    slug: "pearl-earrings",
    name: "أقراط لؤلؤ",
    price: 10,
    description: "وصف تجريبي: أقراط ناعمة بتلبق مع كل طلعة.",
    stock: 5,
  },
  {
    slug: "dainty-ring",
    name: "خاتم ناعم",
    price: 20,
    description: "وصف تجريبي: خاتم بسيط لكل يوم.",
    material: "مادة تجريبية",
    colors: [
      { name: "ذهبي", hex: "#d4af37" },
      { name: "فضي", hex: "#c0c0c0" },
    ],
    sizes: ["6", "7", "8"],
    stock: 3,
  },
  {
    slug: "satin-hair-tie",
    name: "ربطة شعر ساتان",
    price: 30,
    description: "وصف تجريبي: ربطة ساتان ناعمة على الشعر.",
    colors: [
      { name: "أحمر", hex: "#c81e2b" },
      { name: "بيج", hex: "#e6d0b8" },
      { name: "بني", hex: "#6b3e2e" },
    ],
    stock: 8,
  },
  {
    slug: "mini-bag",
    name: "حقيبة صغيرة",
    price: 40,
    description: "وصف تجريبي: حقيبة صغيرة للأساسيات.",
    stock: 0,
  },
];
