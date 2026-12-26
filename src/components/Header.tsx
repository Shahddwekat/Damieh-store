"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useCart } from "@/context/CartContext";

// Temporary list: later it will come from the database
const menuLinks = [
  { label: "وصل حديثاً", href: "/shop?sort=newest" },
  { label: "مجوهرات", href: "/shop?category=jewelry" },
  { label: "إكسسوارات الشعر", href: "/shop?category=hair" },
  { label: "حقائب", href: "/shop?category=bags" },
  { label: "هدايا", href: "/shop?category=gifts" },
];

const iconButton =
  "flex size-11 items-center justify-center rounded-md transition-colors hover:text-action";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { totalItems, isReady } = useCart();

  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-cream">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 py-3">

        {/* Right side: menu */}
        <div>
          <button
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-label={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>

          <nav
            aria-label="القائمة الرئيسية"
            className="hidden gap-6 lg:flex"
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

        {/* Left side: search and cart */}
        <div className="flex justify-end gap-1">

          {/* Search */}
          <button
            type="button"
            className={iconButton}
            aria-label="بحث"
          >
            <Search />
          </button>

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

      {/* Phone menu */}
      {isMenuOpen && (
        <nav
          aria-label="قائمة الموبايل"
          className="border-t border-ink/10 px-4 py-2 lg:hidden"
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