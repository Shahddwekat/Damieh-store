export type Category = {
  slug: string;
  name: string;
};

// Temporary list: the client will manage it from the dashboard later
export const categories: Category[] = [
  { slug: "bags", name: "حقائب" },
  { slug: "accessories", name: "إكسسوارات" },
  { slug: "phone-cases", name: "كفرات موبايل" },
  { slug: "crochet", name: "كروشيه" },
];
