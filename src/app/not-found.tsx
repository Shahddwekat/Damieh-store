import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">هالصفحة مش موجودة</h1>
      <p className="mt-3 text-muted">ممكن الرابط تغيّر أو لسا ما جهزت.</p>
      <Link
        href="/"
        className="mt-8 rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
      >
        ارجعي للرئيسية
      </Link>
    </main>
  );
}
