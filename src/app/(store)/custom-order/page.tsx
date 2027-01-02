import type { Metadata } from "next";
import Link from "next/link";
import CustomOrderForm from "@/components/CustomOrderForm";
import { getSettings, getStorePages } from "@/lib/store-data";

export const metadata: Metadata = {
  title: "طلب كروشيه خاص | ضَمّة",
  description: "احكيلنا شو ببالك، وضَمّة بتعملك قطعة كروشيه على ذوقك",
};

export default async function CustomOrderPage() {
  const [{ whatsappNumber }, pages] = await Promise.all([
    getSettings(),
    getStorePages(),
  ]);

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 md:py-14">
      <h1 className="text-center text-4xl font-bold md:text-5xl">
        كروشيه على ذوقك
      </h1>
      <p className="mt-4 text-center leading-8 text-muted">
        عبّي التفاصيل، وبنكمّل معك على واتساب نتفق على السعر وموعد التسليم.
      </p>
      {pages.some((page) => page.slug === "crochet") && (
        <p className="mt-2 text-center">
          <Link
            href="/info/crochet"
            className="underline underline-offset-4 hover:text-action"
          >
            المدة والعربون والإلغاء
          </Link>
        </p>
      )}

      <CustomOrderForm whatsappNumber={whatsappNumber} />
    </main>
  );
}
