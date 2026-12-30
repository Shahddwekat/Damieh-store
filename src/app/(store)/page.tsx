import Hero from "@/components/Hero";
import HeroCharms from "@/components/HeroCharms";
import Intro from "@/components/Intro";
import ProductCard from "@/components/ProductCard";
import SyncCart from "@/components/SyncCart";
import { getImageUrl } from "@/lib/images";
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
      {/* The look is chosen in the dashboard settings */}
      {settings.heroStyle === "photos" && settings.heroImages.length > 0 ? (
        <Hero
          images={settings.heroImages.map(getImageUrl)}
          title={settings.heroTitle}
          text={settings.heroText}
        />
      ) : (
        <HeroCharms
          item={settings.heroStyle === "case" ? "case" : "bag"}
          title={settings.heroTitle}
          text={settings.heroText}
        />
      )}

      {/* New products */}
      <section id="new" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 pt-14">
        <h2 className="text-2xl font-bold md:text-3xl">وصل حديثاً</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {catalog.products.slice(0, 4).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
