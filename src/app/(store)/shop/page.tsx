import type { Metadata } from "next";
import { Suspense } from "react";
import ShopBrowser from "@/components/ShopBrowser";
import SyncCart from "@/components/SyncCart";
import { getCatalog, getCategories } from "@/lib/store-data";

export const metadata: Metadata = {
  title: "المتجر | ضَمّة",
  description: "كل منتجات ضَمّة: حقائب، إكسسوارات، كفرات موبايل وكروشيه",
};

// Gray cards shown while the shop is loading
function ShopLoading() {
  return (
    <div aria-label="جاري التحميل" className="animate-pulse">
      <div className="mx-auto h-12 w-56 rounded-md bg-ink/10" />
      <div className="mt-28 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {[1, 2, 3, 4].map((card) => (
          <div key={card} className="aspect-[2/3] rounded-md bg-surface" />
        ))}
      </div>
    </div>
  );
}

export default async function ShopPage() {
  const [catalog, categories] = await Promise.all([
    getCatalog(),
    getCategories(),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
      <SyncCart catalog={catalog} />
      <Suspense fallback={<ShopLoading />}>
        <ShopBrowser products={catalog.products} categories={categories} />
      </Suspense>
    </main>
  );
}
