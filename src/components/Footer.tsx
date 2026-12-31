import Link from "next/link";
import { Package } from "lucide-react";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import Logo from "@/components/Logo";
import type { StoreSettings } from "@/lib/types";

type FooterProps = {
  settings: StoreSettings;
};

export default function Footer({ settings }: FooterProps) {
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
    </footer>
  );
}
