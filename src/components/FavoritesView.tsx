"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useFavorites } from "@/lib/favorites";
import type { Product } from "@/lib/types";

export default function FavoritesView({ products }: { products: Product[] }) {
  const favorites = useFavorites();

  if (!favorites) {
    return (
      <p role="status" className="py-24 text-center text-muted">
        جاري التحميل...
      </p>
    );
  }

  // A product that left the store is skipped
  const favoriteProducts = favorites.flatMap(
    (slug) => products.find((product) => product.slug === slug) ?? [],
  );

  if (favoriteProducts.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <Heart size={64} strokeWidth={1.2} className="mb-6 text-brand" />
        <h1 className="text-3xl font-bold">لسا ما في مفضلة</h1>
        <p className="mt-3 text-muted">
          اكبسي على القلب عند أي منتج بعجبك، وبتلاقيه هون.
        </p>
        <Link
          href="/shop"
          className="mt-8 rounded-md bg-action px-10 py-3 font-medium text-white transition-colors hover:bg-action-dark"
        >
          شوفي المنتجات
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">المفضلة</h1>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {favoriteProducts.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </>
  );
}
