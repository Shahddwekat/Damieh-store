import { z } from "zod";

export const pageSlugs = ["about", "delivery", "returns", "crochet", "privacy"];

export type StorePage = {
  slug: string;
  title: string;
  body: string;
};

// What is still written between [square brackets]
export function getBlanks(body: string) {
  return body.match(/\[[^\]]*\]/g) ?? [];
}

export const storePageSchema = z
  .object({
    slug: z.enum(pageSlugs),
    body: z.string().trim().min(10, "اكتبي نص الصفحة").max(6000, "النص طويل"),
    isVisible: z.boolean(),
  })
  .refine((page) => !page.isVisible || !/[[\]]/.test(page.body), {
    path: ["body"],
    message: "عبّي الفراغات اللي بين [ ] وشيلي الأقواس، وبعدها اظهري الصفحة",
  });

export type StorePageInput = z.input<typeof storePageSchema>;
