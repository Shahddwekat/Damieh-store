import Link from "next/link";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import Logo from "@/components/Logo";
import { store } from "@/data/store";

const socialLinks = [
  { name: "إنستغرام", href: store.instagramUrl, Icon: FaInstagram },
  { name: "تيك توك", href: store.tiktokUrl, Icon: FaTiktok },
];

export default function Footer() {
  return (
    <footer className="bg-brand py-12 text-cream">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 md:flex-row md:justify-between">
        <Link href="/" aria-label="الصفحة الرئيسية">
          <Logo className="w-28" />
        </Link>

        <nav
          aria-label="حساباتنا"
          className="flex flex-wrap justify-center gap-x-8 gap-y-2"
        >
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
