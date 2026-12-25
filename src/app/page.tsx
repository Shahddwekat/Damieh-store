import Header from "@/components/Header";
import Logo from "@/components/Logo";
import ProductCard from "@/components/ProductCard";

// Sample products: replace with the real ones before launch
const newProducts = [
  { id: 1, name: "أقراط لؤلؤ", price: 10 },
  { id: 2, name: "سلسلة ناعمة", price: 20 },
  { id: 3, name: "ربطة شعر ساتان", price: 30 },
  { id: 4, name: "حقيبة صغيرة", price: 40 },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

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
            {newProducts.map((product) => (
              <ProductCard
                key={product.id}
                name={product.name}
                price={product.price}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-brand py-10">
        <Logo className="mx-auto w-28 text-cream" />
      </footer>
    </div>
  );
}