"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { popButton } from "@/lib/pop";
import type { Product } from "@/lib/types";

const style =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-md border px-2 text-sm font-medium transition-colors";
const outline =
  "border-action text-action hover:bg-action hover:text-white";

// What the customer must choose before the product can go in the cart
function getChoiceLabel(product: Product) {
  if (product.sizes && product.optionType === "model") {
    return "اختاري نوع الموبايل";
  }
  if (product.colors && product.sizes) return "اختاري اللون والمقاس";
  return product.colors ? "اختاري اللون" : "اختاري المقاس";
}

export default function CardCartButton({ product }: { product: Product }) {
  const { addToCart, isReady } = useCart();
  const [answer, setAnswer] = useState<"added" | "full" | null>(null);
  // Counts clicks, so every click starts the two seconds again
  const [clicks, setClicks] = useState(0);

  // The button goes back to normal after two seconds
  useEffect(() => {
    if (clicks === 0) return;
    const timer = setTimeout(() => setAnswer(null), 2000);
    return () => clearTimeout(timer);
  }, [clicks]);

  if (product.stock === 0) {
    return (
      <p className={`${style} border-transparent bg-ink/10 text-muted`}>
        نفدت الكمية
      </p>
    );
  }

  // With more than one color or size, guessing would send the wrong piece
  if (product.variants && product.variants.length > 1) {
    return (
      <Link href={`/product/${product.slug}`} className={`${style} ${outline}`}>
        {getChoiceLabel(product)}
      </Link>
    );
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const option = product.variants?.[0];
    const isAdded = addToCart({
      slug: product.slug,
      color: option?.color,
      size: option?.size,
      quantity: 1,
    });

    if (isAdded) popButton(event.currentTarget);
    setAnswer(isAdded ? "added" : "full");
    setClicks((current) => current + 1);
  }

  return (
    <>
      <button
        type="button"
        disabled={!isReady}
        onClick={handleClick}
        className={`${style} cursor-pointer ${
          answer === "added" ? "border-action bg-action text-white" : outline
        }`}
      >
        {answer === "added" && <Check size={18} aria-hidden="true" />}
        {answer === "added"
          ? "انضافت"
          : answer === "full"
            ? "ما في كمية أكثر"
            : "أضيفي للسلة"}
      </button>
      {/* Screen readers hear the answer from here */}
      <span role="status" className="sr-only">
        {answer === "added" && `انضافت ${product.name} للسلة`}
        {answer === "full" && "ما في كمية أكثر"}
      </span>
    </>
  );
}
