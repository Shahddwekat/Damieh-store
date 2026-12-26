import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getDeliveryRegions } from "@/lib/store-data";

export const metadata: Metadata = {
  title: "إتمام الطلب | ضَمّة",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const regions = await getDeliveryRegions();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
      <CheckoutForm regions={regions} />
    </main>
  );
}
