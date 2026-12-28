"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useCart } from "@/context/CartContext";
import type { Category } from "@/lib/types";

const iconButton =
  "flex size-11 items-center justify-center rounded-md transition-colors hover:text-action";

// The client can add categories, so the menu may get too long to fit beside the
// logo. A long menu moves behind the menu button, like on phones.
function getMenuLayout(labels: string[]) {
  const width = labels.join("").length * 7.5 + (labels.length - 1) * 24;
  if (width <= 420) return { links: "hidden lg:flex", button: "lg:hidden" };
  if (width <= 530) return { links: "hidden xl:flex", button: "xl:hidden" };
  return { links: "hidden", button: "" };
}

type HeaderProps = {
  categories: Category[];
};

export default function Header({ categories }: HeaderProps) {
  const menuLinks = [
    { label: "وصل حديثاً", href: "/shop?sort=newest" },
    ...categories.map((category) => ({
      label: category.name,
      href: `/shop?category=${category.slug}`,
    })),
  ];

  const layout = getMenuLayout(menuLinks.map((link) => link.label));

  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { totalItems, isReady } = useCart();

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = String(form.get("q") ?? "").trim();
    setIsSearchOpen(false);
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
  }

  const searchButton = (
    <button
      type="button"
      className={iconButton}
      aria-label={isSearchOpen ? "إغلاق البحث" : "بحث"}
      aria-expanded={isSearchOpen}
      onClick={() => {
        setIsSearchOpen(!isSearchOpen);
        setIsMenuOpen(false);
      }}
    >
      {isSearchOpen ? <X /> : <Search />}
    </button>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-cream">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 py-3">

        {/* Right side: menu. Search sits beside the menu button, so both
            sides of the logo have the same number of buttons on phones. */}
        <div className="flex gap-1">
          <button
            type="button"
            className={`${iconButton} ${layout.button}`}
            aria-label={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={isMenuOpen}
            onClick={() => {
              setIsMenuOpen(!isMenuOpen);
              setIsSearchOpen(false);
            }}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
          <div className={layout.button}>{searchButton}</div>

          <nav
            aria-label="القائمة الرئيسية"
            className={`gap-6 ${layout.links}`}
          >
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap font-medium transition-colors hover:text-action"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: logo */}
        <Link
          href="/"
          aria-label="الصفحة الرئيسية"
          onClick={() => setIsMenuOpen(false)}
        >
          <Logo className="w-20 text-brand" />
        </Link>

        {/* Left side: search, favorites and cart */}
        <div className="flex justify-end gap-1">

          <div className={layout.links}>{searchButton}</div>

          {/* Favorites */}
          <Link
            href="/favorites"
            className={iconButton}
            aria-label="المفضلة"
            onClick={() => setIsMenuOpen(false)}
          >
            <Heart />
          </Link>

          {/* Shopping cart */}
          <Link
            href="/cart"
            className={`${iconButton} relative`}
            aria-label={`سلة التسوق، عدد القطع ${totalItems}`}
            onClick={() => setIsMenuOpen(false)}
          >
            <ShoppingBag />

            {/* Cart counter */}
            {isReady && totalItems > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-action px-1 text-[11px] font-bold leading-none text-white"
              >
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </Link>

        </div>
      </div>

      {/* Search */}
      {isSearchOpen && (
        <form
          role="search"
          onSubmit={handleSearch}
          className="border-t border-ink/10 px-4 py-3"
        >
          <div className="mx-auto flex max-w-xl gap-2">
            <input
              type="search"
              name="q"
              autoFocus
              aria-label="ابحثي عن منتج"
              placeholder="شو بتدوري عليه؟"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-ink/20 bg-surface px-4"
            />
            <button
              type="submit"
              className="rounded-md bg-action px-6 font-medium text-white transition-colors hover:bg-action-dark"
            >
              بحث
            </button>
          </div>
        </form>
      )}

      {/* Phone menu */}
      {isMenuOpen && (
        <nav
          aria-label="قائمة الموبايل"
          className={`border-t border-ink/10 px-4 py-2 ${layout.button}`}
        >
          {menuLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-3 text-lg font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
