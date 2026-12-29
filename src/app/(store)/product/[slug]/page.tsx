import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import Price from "@/components/Price";
import ProductGallery from "@/components/ProductGallery";
import ProductOptions from "@/components/ProductOptions";
import SyncCart from "@/components/SyncCart";
import { getCatalog, getProduct, getProducts, getSettings } from "@/lib/store-data";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

// Tells Next.js which product pages to prepare in advance
export async function generateStaticParams() {
  const products = await getProducts();

  // Next.js needs at least one page here, even while the store is empty
  if (products.length === 0) return [{ slug: "empty" }];

  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  return {
    title: product ? `${product.name} | ضَمّة` : "ضَمّة",
    description: product?.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);

  if (!product) notFound();

  const { whatsappNumber } = await getSettings();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:py-12">
      <SyncCart catalog={catalog} />
      <nav aria-label="مسار الصفحة" className="text-sm text-muted">
        <Link href="/" className="hover:text-action">
          الرئيسية
        </Link>
        <span className="mx-2">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 items-start md:grid-cols-2 md:gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <ProductGallery
          key={product.slug}
          images={product.images}
          name={product.name}
        />

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>
            <FavoriteButton slug={product.slug} name={product.name} />
          </div>
          <p className="mt-2 text-2xl font-bold">
            <Price product={product} />
          </p>
          {product.description && (
            <p className="mt-4 whitespace-pre-line leading-8 text-muted">
              {product.description}
            </p>
          )}
          {product.material && (
            <p className="mt-2 text-muted">المادة: {product.material}</p>
          )}

          {product.madeToOrder && (
            <p className="mt-4 border-s-2 border-brand ps-3 leading-7">
              هاي القطعة بنعملها إلك عند الطلب.{" "}
              <Link
                href="/custom-order"
                className="font-bold underline underline-offset-4 hover:text-action"
              >
                بدك تصميم خاص؟
              </Link>
            </p>
          )}

          <ProductOptions product={product} whatsappNumber={whatsappNumber} />
        </div>
      </div>
    </main>
  );
}
