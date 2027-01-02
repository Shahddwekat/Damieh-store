import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import SyncCart from "@/components/SyncCart";
import {
  getCatalog,
  getDeliveryRegions,
  getHasCoupons,
  getStorePages,
} from "@/lib/store-data";

export const metadata: Metadata = {
  title: "إتمام الطلب | ضَمّة",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const [catalog, regions, hasCoupons, pages] = await Promise.all([
    getCatalog(),
    getDeliveryRegions(),
    getHasCoupons(),
    getStorePages(),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
      <SyncCart catalog={catalog} />
      <CheckoutForm
        regions={regions}
        hasCoupons={hasCoupons}
        terms={pages.filter(({ slug }) => slug === "returns" || slug === "privacy")}
      />
    </main>
  );
}
