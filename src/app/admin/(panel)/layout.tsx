import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "لوحة التحكم | ضَمّة",
  robots: { index: false },
};

const sections = [
  { name: "الرئيسية", href: "/admin" },
  { name: "الطلبات", href: "/admin/orders" },
  { name: "المنتجات", href: "/admin/products" },
  { name: "الأقسام", href: "/admin/categories" },
  { name: "التوصيل", href: "/admin/delivery" },
  { name: "الكوبونات", href: "/admin/coupons" },
  { name: "التقارير", href: "/admin/reports" },
  { name: "الصفحات", href: "/admin/pages" },
  { name: "الإعدادات", href: "/admin/settings" },
];

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="print:hidden border-b border-ink/10 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <Link href="/admin" aria-label="لوحة التحكم">
            <Logo className="w-16 text-brand" />
          </Link>

          {/* On phones, the sections get their own row under the logo */}
          <nav
            aria-label="أقسام لوحة التحكم"
            className="order-last -mx-4 w-screen overflow-x-auto px-4 lg:order-none lg:mx-0 lg:w-auto lg:flex-1 lg:ps-4"
          >
            <div className="flex w-max gap-5">
              {sections.map((section) => (
                <Link
                  key={section.href}
                  href={section.href}
                  className="flex min-h-11 items-center font-bold hover:text-action"
                >
                  {section.name}
                </Link>
              ))}
            </div>
          </nav>

          <div className="flex items-center gap-5 text-sm">
            <a
              href="/"
              target="_blank"
              className="flex min-h-11 items-center gap-2 hover:text-action"
            >
              <ExternalLink size={16} />
              شوفي المتجر
            </a>
            <form action={logout}>
              <button
                type="submit"
                className="flex min-h-11 items-center gap-2 hover:text-action"
              >
                <LogOut size={16} />
                خروج
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 print:p-0">
        {children}
      </main>
    </>
  );
}
