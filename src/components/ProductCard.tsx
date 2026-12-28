import Link from "next/link";
import CardCartButton from "@/components/CardCartButton";
import FavoriteButton from "@/components/FavoriteButton";
import Price from "@/components/Price";
import ProductImage from "@/components/ProductImage";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="relative flex flex-col">
      <Link href={`/product/${product.slug}`} className="group block flex-1">
        <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-surface/60">
          <ProductImage
            path={product.images[0]}
            alt={product.name}
            sizes="(min-width: 1024px) 280px, 50vw"
            logoClassName="w-20"
          />
          {product.madeToOrder && product.stock > 0 && (
            <span className="absolute bottom-3 start-3 rounded-md bg-cream px-3 py-1 text-sm font-medium">
              شغل إيد بالطلب
            </span>
          )}
        </div>
        <h3 className="mt-3 font-medium transition-colors group-hover:text-action">
          {product.name}
        </h3>
        <p className="mb-3 mt-1 text-lg font-bold">
          <Price product={product} />
        </p>
      </Link>

      <CardCartButton product={product} />
      {/* Outside the link, so it doesn't open the product */}
      <FavoriteButton
        slug={product.slug}
        name={product.name}
        className="absolute end-2 top-2"
      />
    </article>
  );
}
