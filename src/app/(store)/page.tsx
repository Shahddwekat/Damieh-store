import Intro from "@/components/Intro";
import ProductCard from "@/components/ProductCard";
import SyncCart from "@/components/SyncCart";
import { getCatalog, getSettings } from "@/lib/store-data";

export default async function HomePage() {
  const [catalog, settings] = await Promise.all([
    getCatalog(),
    getSettings(),
  ]);

  return (
    <main className="flex-1">
      <Intro />
      <SyncCart catalog={catalog} />
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center md:py-28">
        <h1 className="text-4xl font-bold leading-snug md:text-6xl md:leading-snug">
          {settings.heroTitle}
        </h1>
        <p className="mt-4 max-w-md text-lg leading-8 text-muted">
          {settings.heroText}
        </p>
        <a
          href="#new"
          className="mt-8 rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
        >
          تسوّقي الآن
        </a>
      </section>

      {/* New products */}
      <section id="new" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20">
        <h2 className="text-2xl font-bold md:text-3xl">وصل حديثاً</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {catalog.products.slice(0, 4).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
