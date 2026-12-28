import type { Metadata } from "next";
import FavoritesView from "@/components/FavoritesView";
import SyncCart from "@/components/SyncCart";
import { getCatalog } from "@/lib/store-data";

export const metadata: Metadata = {
  title: "المفضلة | ضَمّة",
  robots: { index: false },
};

export default async function FavoritesPage() {
  const catalog = await getCatalog();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:py-14">
      <SyncCart catalog={catalog} />
      <FavoritesView products={catalog.products} />
    </main>
  );
}
