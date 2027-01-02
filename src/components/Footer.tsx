import Link from "next/link";
import { Package } from "lucide-react";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import Logo from "@/components/Logo";
import type { StorePage } from "@/lib/store-pages";
import type { StoreSettings } from "@/lib/types";

type FooterProps = {
  settings: StoreSettings;
  pages: StorePage[];
};

export default function Footer({ settings, pages }: FooterProps) {
  // An account without a link is not shown
  const socialLinks = [
    { name: "إنستغرام", href: settings.instagramUrl, Icon: FaInstagram },
    { name: "تيك توك", href: settings.tiktokUrl, Icon: FaTiktok },
  ].filter((link) => link.href);

  return (
    <footer className="bg-brand py-12 text-cream">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 md:flex-row md:justify-between">
        <Link href="/" aria-label="الصفحة الرئيسية">
          <Logo className="w-28" />
        </Link>

        <nav
          aria-label="روابط المتجر"
          className="flex flex-wrap justify-center gap-x-8 gap-y-2"
        >
          <Link
            href="/track"
            className="flex min-h-11 items-center gap-3 text-xl font-bold underline-offset-8 hover:underline"
          >
            <Package size={26} aria-hidden="true" />
            تتبعي طلبك
          </Link>
          {socialLinks.map(({ name, href, Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-3 text-xl font-bold underline-offset-8 hover:underline"
            >
              <Icon size={26} aria-hidden="true" />
              {name}
            </a>
          ))}
        </nav>
      </div>

      {(pages.length > 0 || settings.registerNumber) && (
        <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center gap-x-8 gap-y-3 px-4 md:flex-row md:justify-between">
          <nav
            aria-label="معلومات المتجر"
            className="flex flex-wrap justify-center gap-x-6"
          >
            {pages.map((page) => (
              <Link
                key={page.slug}
                href={`/info/${page.slug}`}
                className="flex min-h-11 items-center font-medium underline-offset-8 hover:underline"
              >
                {page.title}
              </Link>
            ))}
          </nav>
          {settings.registerNumber && (
            <p className="font-medium">
              رقم السجل: <bdi>{settings.registerNumber}</bdi>
            </p>
          )}
        </div>
      )}
    </footer>
  );
}
