import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import PageText from "@/components/PageText";
import {
  getDeliveryRegions,
  getSettings,
  getStorePages,
} from "@/lib/store-data";
import { pageSlugs } from "@/lib/store-pages";

type InfoPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return pageSlugs.map((slug) => ({ slug }));
}

async function getPage(slug: string) {
  return (await getStorePages()).find((page) => page.slug === slug);
}

export async function generateMetadata({
  params,
}: InfoPageProps): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return { title: page ? `${page.title} | ضَمّة` : "ضَمّة" };
}

// The same prices as the checkout, so they never have to be written twice
async function DeliveryPrices() {
  const regions = await getDeliveryRegions();
  if (regions.length === 0) return null;

  return (
    <section className="mt-9">
      <h2 className="text-xl font-bold">أسعار التوصيل</h2>
      <ul className="mt-3 divide-y divide-ink/15 border-y border-ink/15">
        {regions.map((region) => {
          // Only the cities that don't pay the region's price
          const cities = region.cities.filter(
            (city) => city.fee !== undefined && city.fee !== region.fee,
          );
          return (
            <li key={region.id} className="py-3">
              <div className="flex justify-between gap-4">
                <span>
                  {region.name}
                  {region.estimatedTime && (
                    <span className="text-muted"> ({region.estimatedTime})</span>
                  )}
                </span>
                <span className="shrink-0 font-bold">{region.fee} ₪</span>
              </div>
              {cities.map((city) => (
                <div
                  key={city.name}
                  className="mt-1 flex justify-between gap-4 ps-4 text-muted"
                >
                  <span>{city.name}</span>
                  <span className="shrink-0">{city.fee} ₪</span>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

async function Info({ params }: InfoPageProps) {
  const { slug } = await params;
  const [page, { whatsappNumber }] = await Promise.all([
    getPage(slug),
    getSettings(),
  ]);

  if (!page) notFound();

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">{page.title}</h1>
      <PageText text={page.body} />
      {slug === "delivery" && <DeliveryPrices />}

      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-md border border-ink px-6 font-medium transition-colors hover:bg-ink hover:text-white"
        >
          <MessageCircle size={20} />
          عندك سؤال؟ احكي معنا
        </a>
      )}
    </>
  );
}

// Suspense lets a page that was hidden when the site was built open later
export default function InfoPage({ params }: InfoPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 md:py-16">
      <Suspense
        fallback={
          <p role="status" className="py-24 text-center text-muted">
            جاري التحميل...
          </p>
        }
      >
        <Info params={params} />
      </Suspense>
    </main>
  );
}
