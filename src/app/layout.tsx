import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CartProvider } from "@/context/CartContext";
import { getCategories, getProducts, getSettings } from "@/lib/store-data";
import "./globals.css";

// Temporary font until the official Ping AR files arrive
const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "ضَمّة | Damieh",
  description: "إكسسوارات وحقائب وهدايا من ضَمّة",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [products, categories, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getSettings(),
  ]);

  return (
    <html lang="ar" dir="rtl" className={arabicFont.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <CartProvider products={products}>
          {settings.announcement && (
            <p className="bg-ink px-4 py-2 text-center text-sm text-white">
              {settings.announcement}
            </p>
          )}
          <Header categories={categories} />
          {children}
          <Footer settings={settings} />
        </CartProvider>
      </body>
    </html>
  );
}
