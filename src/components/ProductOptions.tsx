"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Banknote, Check, MessageCircle, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { roundMoney } from "@/lib/money";
import { popButton } from "@/lib/pop";
import type { Product } from "@/lib/types";

type Props = {
  product: Product;
  whatsappNumber: string;
};

export default function ProductOptions(props: Props) {
  return <Options key={props.product.slug} {...props} />;
}

function Options({ product, whatsappNumber }: Props) {
  const { colors = [], sizes = [], variants } = product;
  const isModel = product.optionType === "model";
  const sizeLabel = isModel ? "نوع الموبايل" : "المقاس";

  const [color, setColor] = useState(colors[0]?.name);
  // With more than one size, the customer chooses. A ready choice here would
  // send cases for the wrong phone.
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : undefined);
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

  function getStock(colorName?: string, sizeName?: string) {
    if (!variants) return product.stock;
    return (
      variants.find(
        (item) => item.color === colorName && item.size === sizeName,
      )?.stock ?? 0
    );
  }

  const needsSize = sizes.length > 0 && !size;
  const stock = needsSize ? 0 : getStock(color, size);
  // Before a size is chosen, the color is sold out only if all sizes are
  const isSoldOut = needsSize
    ? sizes.every((item) => getStock(color, item) === 0)
    : stock === 0;
  const count = Math.min(quantity, Math.max(1, stock));

  // A new choice starts from one piece
  function clearAnswer() {
    setQuantity(1);
    setNotice("");
    setAddedCount(0);
  }

  // True when the customer can continue, otherwise tells her what is missing
  function checkSize() {
    if (!needsSize) return true;
    setNotice(isModel ? "اختاري نوع موبايلك أول" : "اختاري المقاس أول");
    return false;
  }

  function handleAddToCart(event: MouseEvent<HTMLButtonElement>) {
    if (!checkSize()) return;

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

  function orderOnWhatsApp() {
    if (!checkSize()) return;
    if (!whatsappNumber) {
      setNotice("الطلب عبر واتساب رح يتوفر قريباً");
      return;
    }

    const message = [
      `مرحبا ضَمّة، حابة أطلب ${product.name}`,
      color && `اللون: ${color}`,
      size && `${sizeLabel}: ${size}`,
      `الكمية: ${count}`,
      `المجموع: ${roundMoney(product.price * count)} ₪`,
      window.location.href,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  const stepStyle =
    "grid size-12 cursor-pointer place-items-center rounded-full transition-colors enabled:hover:text-action disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div className="mt-6 space-y-7 border-t border-ink/15 pt-6">
      {/* Colors: round samples, with the chosen name beside the title */}
      {colors.length > 0 && (
        <fieldset>
          <legend className="font-bold">
            اللون: <span className="font-normal">{color}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {colors.map(({ name, hex }) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={color === name}
                title={name}
                onClick={() => {
                  if (name === color) return;
                  setColor(name);
                  clearAnswer();
                }}
                className="size-11 cursor-pointer rounded-full border border-ink/20 ring-offset-3 ring-offset-cream transition-shadow hover:ring-1 hover:ring-ink/50 aria-pressed:ring-2 aria-pressed:ring-ink"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </fieldset>
      )}

      {/* Sizes or phone models */}
      {sizes.length > 0 && (
        <fieldset>
          <legend className="font-bold">
            {sizeLabel}:{" "}
            <span className="font-normal">
              {size ? <bdi>{size}</bdi> : "اختاري"}
            </span>
          </legend>
          <div
            className={
              isModel
                ? "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3"
                : "mt-3 flex flex-wrap gap-2"
            }
          >
            {sizes.map((item) => {
              const isOut = getStock(color, item) === 0;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={size === item}
                  disabled={isOut}
                  onClick={() => {
                    if (item === size) return;
                    setSize(item);
                    clearAnswer();
                  }}
                  className="min-h-11 min-w-12 cursor-pointer rounded-full border border-ink/30 px-4 text-sm transition-colors enabled:hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white disabled:cursor-not-allowed disabled:border-ink/15 disabled:text-ink/45 disabled:line-through"
                >
                  <bdi>{item}</bdi>
                  {isOut && <span className="sr-only"> نفدت</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="space-y-3">
        {/* Quantity and the cart button share one line */}
        <div className="flex gap-3">
          <div
            role="group"
            aria-label="الكمية"
            className="flex shrink-0 items-center rounded-full border border-ink/30"
          >
            <button
              type="button"
              aria-label="تقليل الكمية"
              disabled={count <= 1}
              onClick={() => {
                setQuantity(count - 1);
                setNotice("");
              }}
              className={stepStyle}
            >
              <Minus size={16} />
            </button>
            <output className="w-5 text-center font-bold">{count}</output>
            <button
              type="button"
              aria-label="زيادة الكمية"
              disabled={count >= stock}
              onClick={() => {
                setQuantity(count + 1);
                setNotice("");
              }}
              className={stepStyle}
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            type="button"
            disabled={isSoldOut || !isReady}
            onClick={handleAddToCart}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-action px-4 font-medium text-white transition-colors enabled:hover:bg-action-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAdded && <Check size={20} aria-hidden="true" />}
            {isAdded ? "انضافت" : isSoldOut ? "نفدت الكمية" : "أضيفي للسلة"}
          </button>
        </div>

        {/* Problems are written here. Success shows on the button, and screen
            readers hear it from this line */}
        <p
          role="status"
          className={`font-medium text-action empty:hidden ${
            isAdded ? "sr-only" : ""
          }`}
        >
          {isAdded ? "تمت الإضافة للسلة" : notice}
        </p>

        <button
          type="button"
          disabled={isSoldOut}
          onClick={orderOnWhatsApp}
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 font-medium underline-offset-4 transition-colors enabled:hover:text-action enabled:hover:underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          <MessageCircle size={20} aria-hidden="true" />
          أو اطلبيها عبر واتساب
        </button>
      </div>

      <p className="flex items-center gap-3 border-t border-ink/15 pt-5 text-muted">
        <Banknote size={22} aria-hidden="true" className="shrink-0" />
        الدفع كاش لما يوصلك الطلب
      </p>
    </div>
  );
}
