import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "لوحة التحكم | ضَمّة",
  robots: { index: false },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="border-b border-ink/10 bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
          <div className="flex items-center gap-6">
            <Link href="/admin" aria-label="لوحة التحكم">
              <Logo className="w-16 text-brand" />
            </Link>
            <nav aria-label="أقسام لوحة التحكم">
              <Link
                href="/admin"
                className="flex min-h-11 items-center font-bold hover:text-action"
              >
                الطلبات
              </Link>
            </nav>
          </div>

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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {children}
      </main>
    </>
  );
}
