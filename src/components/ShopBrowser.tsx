"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { Category, Product } from "@/lib/types";

type ShopBrowserProps = {
  products: Product[];
  categories: Category[];
};

// Makes Arabic search forgiving: أ/إ/آ = ا, ة = ه, ى = ي, and no diacritics
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

// Turns a price from the address bar into a number, or undefined if invalid
function readPrice(value: string | null) {
  if (!value) return undefined;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : undefined;
}

const priceField =
  "min-h-11 w-20 border-b border-ink/30 bg-transparent text-center text-ink outline-none focus:border-action";

export default function ShopBrowser({ products, categories }: ShopBrowserProps) {
  const searchParams = useSearchParams();
  const [areFiltersOpen, setAreFiltersOpen] = useState(false);

  // All filters live in the page address, so a filtered page can be shared
  const categorySlug = searchParams.get("category") ?? "";
  const query = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const minPrice = readPrice(searchParams.get("min"));
  const maxPrice = readPrice(searchParams.get("max"));
  const onlyAvailable = searchParams.get("available") === "1";

  const category = categories.find((item) => item.slug === categorySlug);

  function getShopUrl(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [name, value] of Object.entries(changes)) {
      if (value) params.set(name, value);
      else params.delete(name);
    }
    const text = params.toString();
    return text ? `/shop?${text}` : "/shop";
  }

  function updateFilters(changes: Record<string, string>) {
    // Changes the address without asking the server, so filters feel instant
    window.history.replaceState(null, "", getShopUrl(changes));
  }

  function handlePriceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    updateFilters({
      min: String(form.get("min") ?? ""),
      max: String(form.get("max") ?? ""),
    });
  }

  const visibleProducts = products.filter((product) => {
    const text = normalize(`${product.name} ${product.description}`);
    return (
      (!categorySlug || product.categories.includes(categorySlug)) &&
      (!query || text.includes(normalize(query))) &&
      (minPrice === undefined || product.price >= minPrice) &&
      (maxPrice === undefined || product.price <= maxPrice) &&
      (!onlyAvailable || product.stock > 0)
    );
  });

  // The products list is already ordered from newest to oldest
  if (sort === "price-asc") visibleProducts.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") visibleProducts.sort((a, b) => b.price - a.price);

  const title =
    category?.name ?? (sort === "newest" ? "وصل حديثاً" : "كل المنتجات");

  const activeFilters =
    (minPrice !== undefined || maxPrice !== undefined ? 1 : 0) +
    (onlyAvailable ? 1 : 0);

  return (
    <>
      <h1 className="text-center text-4xl font-bold md:text-5xl">{title}</h1>

      {query && (
        <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-muted">
          نتائج البحث عن: <strong className="text-ink">{query}</strong>
          <button
            type="button"
            aria-label="إلغاء البحث"
            onClick={() => updateFilters({ q: "" })}
            className="flex size-11 items-center justify-center hover:text-action"
          >
            <X size={18} />
          </button>
        </p>
      )}

      {/* Crochet can also be made from the customer's own idea */}
      {categorySlug === "crochet" && (
        <div className="mt-4 text-center">
          <p className="text-muted">
            اختاري من الموجود، أو احكيلنا شو ببالك وبنعملك إياه.
          </p>
          <Link
            href="/custom-order"
            className="mt-4 inline-flex min-h-11 items-center rounded-md bg-action px-8 font-medium text-white transition-colors hover:bg-action-dark"
          >
            اطلبي تصميم خاص
          </Link>
        </div>
      )}

      {/* One quiet line: filters on the right, sorting on the left */}
      <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-2 text-sm md:mt-8">
        <button
          type="button"
          aria-expanded={areFiltersOpen}
          onClick={() => setAreFiltersOpen(!areFiltersOpen)}
          className="flex min-h-11 items-center gap-2 transition-colors hover:text-action"
        >
          <SlidersHorizontal size={16} />
          فلترة
          {activeFilters > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-action text-xs font-bold text-white">
              {activeFilters}
            </span>
          )}
        </button>

        <p role="status" className="hidden text-muted sm:block">
          عدد المنتجات: {visibleProducts.length}
        </p>

        <select
          aria-label="ترتيب المنتجات"
          value={sort === "price-asc" || sort === "price-desc" ? sort : ""}
          onChange={(event) => updateFilters({ sort: event.target.value })}
          className="min-h-11 cursor-pointer bg-transparent transition-colors hover:text-action"
        >
          <option value="">الأحدث</option>
          <option value="price-asc">الأقل سعراً</option>
          <option value="price-desc">الأعلى سعراً</option>
        </select>
      </div>

      {/* Filters: hidden until the customer asks for them */}
      {areFiltersOpen && (
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3 border-t border-ink/10 py-3 text-sm">
          <form
            key={`${minPrice}-${maxPrice}`}
            onSubmit={handlePriceSubmit}
            className="flex flex-wrap items-center gap-2"
          >
            <span>السعر</span>
            <input
              type="number"
              name="min"
              min={0}
              aria-label="أقل سعر"
              placeholder="من"
              defaultValue={minPrice}
              className={priceField}
            />
            <span className="text-muted">-</span>
            <input
              type="number"
              name="max"
              min={0}
              aria-label="أعلى سعر"
              placeholder="إلى"
              defaultValue={maxPrice}
              className={priceField}
            />
            <span className="text-muted">₪</span>
            <button
              type="submit"
              className="min-h-11 px-3 font-bold text-action hover:text-action-dark"
            >
              تطبيق
            </button>
          </form>

          <label className="flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) =>
                updateFilters({ available: event.target.checked ? "1" : "" })
              }
              className="size-4 accent-action"
            />
            المتوفر فقط
          </label>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={() => updateFilters({ min: "", max: "", available: "" })}
              className="min-h-11 text-muted underline underline-offset-4 hover:text-action"
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      )}

      {visibleProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {visibleProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold">ما لقينا منتجات</h2>
          <p className="mt-3 text-muted">جربي كلمة ثانية أو شيلي الفلاتر.</p>
          <Link
            href="/shop"
            className="mt-8 inline-block rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
          >
            شوفي كل المنتجات
          </Link>
        </div>
      )}

      {/* A way back to everything, since the header only lists categories */}
      {category && visibleProducts.length > 0 && (
        <p className="mt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center underline underline-offset-4 transition-colors hover:text-action"
          >
            شوفي كل المنتجات
          </Link>
        </p>
      )}
    </>
  );
}
