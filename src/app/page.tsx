import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

export default function HomePage() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center md:py-28">
        <h1 className="text-4xl font-bold leading-snug md:text-6xl md:leading-snug">
          تفاصيل صغيرة بتحلّي يومك
        </h1>
        <p className="mt-4 max-w-md text-lg leading-8 text-muted">
          إكسسوارات وحقائب وهدايا مختارة بحب، إلك أو لحدا بتحبيه.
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
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
