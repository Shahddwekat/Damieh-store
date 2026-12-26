import type { Product } from "@/lib/types";

type PriceProps = {
  product: Product;
};

// Shows the price, and the old one crossed out when there is a discount
export default function Price({ product }: PriceProps) {
  // inline-block keeps the two prices from mixing in right-to-left text
  return (
    <>
      {product.oldPrice && (
        <del className="me-2 inline-block text-[0.8em] font-normal text-muted">
          <span className="sr-only">السعر قبل الخصم: </span>
          {product.oldPrice} ₪
        </del>
      )}
      <span className="inline-block">{product.price} ₪</span>
    </>
  );
}
