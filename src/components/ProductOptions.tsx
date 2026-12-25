"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus } from "lucide-react";
import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

type Props = {
  product: Product;
};

export default function ProductOptions({ product }: Props) {
  return <Options key={product.slug} product={product} />;
}

function Options({ product }: Props) {
  const [color, setColor] = useState(product.colors?.[0]?.name);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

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
    setIsSuccess(false);
  }

  // Add product to cart
  function handleAddToCart() {
    if (soldOut || !isReady) return;

    const success = addToCart({
      slug: product.slug,
      color,
      size,
      quantity: count,
    });

    if (success) {
      setIsSuccess(true);
      setNotice("تمت الإضافة للسلة بنجاح ♡");
      setQuantity(1);
    } else {
      setIsSuccess(false);
      setNotice("الكمية المطلوبة تتجاوز المخزون المتوفر");
    }
  }

  // Order through WhatsApp
  function orderOnWhatsApp() {
    const phone =
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

    if (!phone) {
      setIsSuccess(false);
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
        phone +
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
            " bg-[#c81e2b] text-white enabled:hover:bg-[#ad1824]"
          }
          onClick={handleAddToCart}
        >
          {soldOut ? "نفدت الكمية" : "أضيفي للسلة"}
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

        {/* Success and error messages */}
        <p
          role="status"
          className={`text-center text-sm font-medium empty:sr-only ${
            isSuccess && !soldOut
              ? "text-green-700"
              : "text-[#c81e2b]"
          }`}
        >
          {soldOut
            ? "هذا الخيار غير متوفر حالياً"
            : notice}
        </p>

      </div>
    </div>
  );
}