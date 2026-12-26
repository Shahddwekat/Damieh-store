import Link from "next/link";
import Price from "@/components/Price";
import ProductImage from "@/components/ProductImage";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const isSoldOut = product.stock === 0;

  return (
    <article className="overflow-hidden rounded-md border border-ink/10 bg-surface">
      <Link href={`/product/${product.slug}`} className="group flex h-full flex-col">
        <div className="relative flex aspect-square items-center justify-center bg-ink/5">
          <ProductImage
            path={product.images[0]}
            alt={product.name}
            sizes="(min-width: 1024px) 280px, 50vw"
            logoClassName="w-20"
          />
          {product.madeToOrder && !isSoldOut && (
            <span className="absolute start-3 top-3 rounded-md bg-cream px-3 py-1 text-sm font-medium">
              شغل إيد بالطلب
            </span>
          )}
          {isSoldOut && (
            <span className="absolute start-3 top-3 rounded-md bg-ink px-3 py-1 text-sm text-white">
              نفدت الكمية
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-medium">{product.name}</h3>
          <p className="mt-1 text-lg font-bold"><Price product={product} /></p>
          <span className="mt-4 rounded-md bg-action px-3 py-3 text-center text-sm font-medium text-white transition-colors group-hover:bg-action-dark">
            شوفي المنتج
          </span>
        </div>
      </Link>
    </article>
  );
}
