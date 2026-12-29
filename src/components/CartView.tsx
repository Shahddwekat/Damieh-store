"use client";

import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

import ProductImage from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { roundMoney } from "@/lib/money";

export default function CartView() {
  const {
    products,
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    isReady,
  } = useCart();

  // Loading cart
  if (!isReady) {
    return (
      <main className="flex flex-1 items-center justify-center py-24">
        <p className="text-ink">جاري تحميل السلة...</p>
      </main>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">

        <ShoppingBag
          size={64}
          strokeWidth={1.2}
          className="mb-6 text-brand"
        />

        <h1 className="text-3xl font-bold text-ink">
          سلّتك فاضية
        </h1>

        <p className="mt-3 text-muted">
          لسا في تفاصيل صغيرة بتستاهل تكون إلك ♡
        </p>

        <Link
          href="/#new"
          className="mt-8 rounded-md bg-action px-10 py-3 font-medium text-white transition-opacity hover:opacity-90"
        >
          ابدئي التسوّق
        </Link>

      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 text-ink md:py-16">

      {/* Page title */}
      <div className="mb-10 flex items-center gap-3">
        <h1 className="text-3xl font-bold md:text-4xl">
          سلّة التسوّق
        </h1>

        <span className="text-lg text-muted">
          ({totalItems})
        </span>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">

        {/* Cart products */}
        <section>
          <div className="divide-y divide-ink/15 border-y border-ink/15">

            {items.map((item) => {
              const product = products.find(
                (p) => p.slug === item.slug
              );

              if (!product) return null;

              const variant = product.variants?.find(
                (v) =>
                  v.color === item.color &&
                  v.size === item.size
              );

              const stock = product.variants
                ? (variant?.stock ?? 0)
                : product.stock;

              return (
                <article
                  key={JSON.stringify([
                    item.slug,
                    item.color,
                    item.size,
                  ])}
                  className="flex gap-4 py-6 md:gap-6"
                >

                  {/* Product image */}
                  <Link
                    href={`/product/${product.slug}`}
                    aria-label={product.name}
                    className="relative flex size-24 shrink-0 overflow-hidden items-center justify-center rounded-md bg-white md:size-36"
                  >
                    <ProductImage
                      path={product.images[0]}
                      alt=""
                      sizes="144px"
                      logoClassName="w-14 md:w-20"
                    />
                  </Link>

                  {/* Product details */}
                  <div className="flex min-w-0 flex-1 flex-col">

                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${product.slug}`}
                        className="text-lg font-bold transition-colors hover:text-action md:text-xl"
                      >
                        {product.name}
                      </Link>

                      <button
                        type="button"
                        aria-label={`حذف ${product.name}`}
                        onClick={() => removeFromCart(item)}
                        className="cursor-pointer p-2 text-ink/60 transition-colors hover:text-action"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>

                    {/* Selected color */}
                    {item.color && (
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                        <span>اللون:</span>

                        <span
                          className="size-4 rounded-full border border-black/10"
                          style={{
                            backgroundColor: product.colors?.find(
                              (c) => c.name === item.color
                            )?.hex,
                          }}
                        />

                        <span>{item.color}</span>
                      </div>
                    )}

                    {/* Selected size */}
                    {item.size && (
                      <p className="mt-1 text-sm text-muted">
                        {product.optionType === "model"
                          ? "نوع الموبايل"
                          : "المقاس"}
                        : <bdi>{item.size}</bdi>
                      </p>
                    )}

                    {/* Unit price */}
                    <p className="mt-1 text-sm text-muted">
                      سعر القطعة: {product.price} ₪
                    </p>

                    {/* Quantity and total */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                      <div className="inline-flex items-center rounded-md border border-ink/15 bg-white">

                        <button
                          type="button"
                          aria-label="تقليل الكمية"
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity - 1
                            )
                          }
                          className="grid size-9 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="w-8 text-center">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label="زيادة الكمية"
                          disabled={item.quantity >= stock}
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity + 1
                            )
                          }
                          className="grid size-9 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Plus size={16} />
                        </button>

                      </div>

                      <p className="text-lg font-bold">
                        {roundMoney(product.price * item.quantity)} ₪
                      </p>

                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Continue shopping */}
          <Link
            href="/#new"
            className="mt-6 inline-flex items-center gap-2 font-medium transition-colors hover:text-action"
          >
            متابعة التسوّق
            <ArrowLeft size={18} />
          </Link>

        </section>

        {/* Order summary */}
        <aside className="rounded-lg border border-ink/15 bg-white/40 p-6 lg:sticky lg:top-28">

          <h2 className="mb-6 text-2xl font-bold">
            ملخّص الطلب
          </h2>

          <div className="space-y-4">

            <div className="flex justify-between">
              <span>عدد القطع</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between">
              <span>المجموع الفرعي</span>
              <span>{subtotal} ₪</span>
            </div>

            <div className="flex justify-between gap-3">
              <span>التوصيل</span>

              <span className="text-sm text-muted">
                يُحدّد عند إتمام الطلب
              </span>
            </div>

          </div>

          <div className="my-6 border-t border-ink/15" />

          <div className="flex items-center justify-between text-xl font-bold">
            <span>المجموع قبل التوصيل</span>
            <span>{subtotal} ₪</span>
          </div>

          <Link
            href="/checkout"
            className="mt-6 flex min-h-12 w-full items-center justify-center rounded-md bg-action font-medium text-white transition-opacity hover:opacity-90"
          >
            إتمام الطلب
          </Link>

          <p className="mt-4 text-center text-sm text-muted">
            الدفع عند الاستلام
          </p>

        </aside>
      </div>
    </main>
  );
}
