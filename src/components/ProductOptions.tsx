"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Check, MessageCircle, Minus, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";

type Props = {
  product: Product;
  whatsappNumber: string;
};

export default function ProductOptions(props: Props) {
  return <Options key={props.product.slug} {...props} />;
}

// A quick "pop", skipped for people who turned off animations on their device
function popButton(button: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  button.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(0.96)", offset: 0.25 },
      { transform: "scale(1.05)", offset: 0.6 },
      { transform: "scale(1)" },
    ],
    { duration: 350, easing: "ease-out" },
  );
}

function Options({ product, whatsappNumber }: Props) {
  const [color, setColor] = useState(product.colors?.[0]?.name);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  // Counts successful clicks: above zero, the button itself says "added"
  const [addedCount, setAddedCount] = useState(0);
  const isAdded = addedCount > 0;

  // The button goes back to normal after two seconds
  useEffect(() => {
    if (addedCount === 0) return;
    const timer = setTimeout(() => setAddedCount(0), 2000);
    return () => clearTimeout(timer);
  }, [addedCount]);

  const { addToCart, isReady } = useCart();

  // Find selected variant
  const variant = product.variants?.find(
    (v) => v.color === color && v.size === size
  );

  // Get available stock
  const stock = product.variants
    ? (variant?.stock ?? 0)
    : product.stock;

  const soldOut = stock <= 0;

  const count = Math.min(quantity, Math.max(0, stock));

  // Reset quantity when options change
  function resetQuantity() {
    setQuantity(1);
    setNotice("");
    setAddedCount(0);
  }

  // Add product to cart
  function handleAddToCart(event: MouseEvent<HTMLButtonElement>) {
    if (soldOut || !isReady) return;

    const success = addToCart({
      slug: product.slug,
      color,
      size,
      quantity: count,
    });

    if (success) {
      setAddedCount((current) => current + 1);
      popButton(event.currentTarget);
      setNotice("");
      setQuantity(1);
    } else {
      setAddedCount(0);
      setNotice("ما في كمية كافية، ممكن القطعة موجودة بسلتك");
    }
  }

  // Order through WhatsApp
  function orderOnWhatsApp() {
    if (!whatsappNumber) {
      setNotice("الطلب عبر واتساب رح يتوفر قريباً");
      return;
    }

    const message = [
      "مرحبا ضَمّة، حابة أطلب " + product.name,
      color && "اللون: " + color,
      size && "المقاس: " + size,
      "الكمية: " + count,
      "المجموع: " + product.price * count + " ₪",
      window.location.href,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      "https://wa.me/" +
        whatsappNumber +
        "?text=" +
        encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer"
    );
  }

  // Styles
  const optionStyle =
    "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-black/15 bg-white px-3 transition-colors cursor-pointer aria-pressed:border-current aria-pressed:ring-1 aria-pressed:ring-current";

  const stepStyle =
    "grid size-11 place-items-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-30";

  const actionStyle =
    "flex min-h-12 w-full items-center justify-center gap-2 rounded-md font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div dir="rtl" className="mt-8 space-y-6 text-[#6b3e2e]">

      {/* Colors */}
      {!!product.colors?.length && (
        <fieldset>
          <legend className="mb-2 font-medium">
            اللون
          </legend>

          <div className="flex flex-wrap gap-2">
            {product.colors.map(({ name, hex }) => (
              <button
                key={name}
                type="button"
                className={optionStyle}
                aria-pressed={color === name}
                onClick={() => {
                  if (name === color) return;

                  setColor(name);
                  resetQuantity();
                }}
              >
                <span
                  className="size-5 rounded-full border border-black/10"
                  style={{ backgroundColor: hex }}
                />

                {name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Sizes */}
      {!!product.sizes?.length && (
        <fieldset>
          <legend className="mb-2 font-medium">
            المقاس
          </legend>

          <div className="flex flex-wrap gap-2">
            {product.sizes.map((value) => (
              <button
                key={value}
                type="button"
                className={optionStyle}
                aria-pressed={size === value}
                onClick={() => {
                  if (value === size) return;

                  setSize(value);
                  resetQuantity();
                }}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Quantity */}
      <fieldset>
        <legend className="mb-2 font-medium">
          الكمية
        </legend>

        <div className="inline-flex items-center rounded-md border border-black/15 bg-white">

          <button
            type="button"
            aria-label="تقليل الكمية"
            className={stepStyle}
            disabled={count <= 1}
            onClick={() => {
              setQuantity(count - 1);
              setNotice("");
            }}
          >
            <Minus size={18} />
          </button>

          <output className="w-8 text-center">
            {count}
          </output>

          <button
            type="button"
            aria-label="زيادة الكمية"
            className={stepStyle}
            disabled={count >= stock}
            onClick={() => {
              setQuantity(count + 1);
              setNotice("");
            }}
          >
            <Plus size={18} />
          </button>

        </div>
      </fieldset>

      {/* Action buttons */}
      <div className="space-y-3">

        {/* Add to cart */}
        <button
          type="button"
          disabled={soldOut || !isReady}
          className={
            actionStyle +
            " bg-action text-white enabled:hover:bg-action-dark"
          }
          onClick={handleAddToCart}
        >
          {isAdded && <Check size={20} aria-hidden="true" />}
          {isAdded
            ? "تمت الإضافة للسلة"
            : soldOut
              ? "نفدت الكمية"
              : "أضيفي للسلة"}
        </button>

        {/* WhatsApp */}
        <button
          type="button"
          disabled={soldOut}
          className={
            actionStyle +
            " border border-current enabled:hover:bg-white/40"
          }
          onClick={orderOnWhatsApp}
        >
          <MessageCircle size={20} />
          اطلبي عبر واتساب
        </button>

        {/* Only problems are written here. Success shows on the button, and
            screen readers hear it from this line */}
        <p
          role="status"
          className={`text-center text-sm font-medium empty:sr-only ${
            isAdded ? "sr-only" : "text-action"
          }`}
        >
          {isAdded
            ? "تمت الإضافة للسلة"
            : soldOut
              ? "هذا الخيار غير متوفر حالياً"
              : notice}
        </p>

      </div>
    </div>
  );
}
