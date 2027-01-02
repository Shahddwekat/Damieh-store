import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CartProvider } from "@/context/CartContext";
import {
  getCatalog,
  getCategories,
  getSettings,
  getStorePages,
} from "@/lib/store-data";

// Everything customers see. The dashboard has its own layout.
export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [catalog, categories, settings, pages] = await Promise.all([
    getCatalog(),
    getCategories(),
    getSettings(),
    getStorePages(),
  ]);

  return (
    <CartProvider catalog={catalog}>
      {settings.announcement && (
        <p className="bg-ink px-4 py-2 text-center text-sm text-white">
          {settings.announcement}
        </p>
      )}
      <Header categories={categories} />
      {children}
      <Footer settings={settings} pages={pages} />
    </CartProvider>
  );
}
