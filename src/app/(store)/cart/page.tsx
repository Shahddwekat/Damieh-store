import type { Metadata } from "next";
import CartView from "@/components/CartView";
import SyncCart from "@/components/SyncCart";
import { getCatalog } from "@/lib/store-data";

export const metadata: Metadata = {
  title: "سلة التسوّق | ضَمّة",
};

export default async function CartPage() {
  const catalog = await getCatalog();

  return (
    <>
      <SyncCart catalog={catalog} />
      <CartView />
    </>
  );
}
