"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus } from "lucide-react";
import type { Product } from "@/data/products";
import { store } from "@/data/store";

type ProductOptionsProps = {
  product: Product;
};

const optionButton =
  "flex min-h-11 items-center gap-2 rounded-md border bg-surface px-4 transition-colors";
const selectedOption = "border-ink ring-1 ring-ink";
const normalOption = "border-ink/20 hover:border-ink";

export default function ProductOptions({ product }: ProductOptionsProps) {
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  // Returns what the customer still has to choose, or an empty string
  function getMissingChoice() {
    if (product.colors && !color) return "اختاري اللون أول";
    if (product.sizes && !size) return "اختاري المقاس أول";
    return "";
  }

  function handleAddToCart() {
    // Temporary: the real cart is the next step
    setMessage(getMissingChoice() || "السلة لسا قيد البناء");
  }

  function handleWhatsApp() {
    const missingChoice = getMissingChoice();
    setMessage(missingChoice);
    if (missingChoice) return;

    const lines = [
      "مرحبا، بدي أطلب من ضَمّة:",
      `المنتج: ${product.name}`,
      color && `اللون: ${color}`,
      size && `المقاس: ${size}`,
      `الكمية: ${quantity}`,
      `السعر: ${product.price * quantity} ₪`,
      window.location.href,
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    window.open(
      `https://wa.me/${store.whatsappNumber}?text=${text}`,
      "_blank",
      "noopener",
    );
  }

  if (product.stock === 0) {
    return (
      <p className="mt-8 rounded-md border border-ink/20 px-4 py-3 text-center font-medium">
        نفدت الكمية حالياً
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      {product.colors && (
        <fieldset>
          <legend className="font-medium">اللون</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.colors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-pressed={color === option.name}
                onClick={() => {
                  setColor(option.name);
                  setMessage("");
                }}
                className={`${optionButton} ${
                  color === option.name ? selectedOption : normalOption
                }`}
              >
                <span
                  className="size-5 rounded-full border border-ink/20"
                  style={{ backgroundColor: option.hex }}
                />
                {option.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {product.sizes && (
        <fieldset>
          <legend className="font-medium">المقاس</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={size === option}
                onClick={() => {
                  setSize(option);
                  setMessage("");
                }}
                className={`${optionButton} ${
                  size === option ? selectedOption : normalOption
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <p className="font-medium">الكمية</p>
        <div className="mt-2 inline-flex items-center rounded-md border border-ink/20 bg-surface">
          <button
            type="button"
            aria-label="تقليل الكمية"
            disabled={quantity === 1}
            onClick={() => setQuantity(quantity - 1)}
            className="flex size-11 items-center justify-center disabled:opacity-30"
          >
            <Minus size={18} />
          </button>
          <span aria-live="polite" className="w-8 text-center font-medium">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="زيادة الكمية"
            disabled={quantity === product.stock}
            onClick={() => setQuantity(quantity + 1)}
            className="flex size-11 items-center justify-center disabled:opacity-30"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full rounded-md bg-action px-6 py-3 font-medium text-white transition-colors hover:bg-action-dark"
        >
          أضيفي للسلة
        </button>
        <button
          type="button"
          onClick={handleWhatsApp}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-ink px-6 py-3 font-medium transition-colors hover:bg-ink hover:text-white"
        >
          <MessageCircle size={20} />
          اطلبي عبر واتساب
        </button>
        <p role="status" className="min-h-6 text-center font-medium text-error">
          {message}
        </p>
      </div>
    </div>
  );
}
