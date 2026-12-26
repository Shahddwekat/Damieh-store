import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import AdminLoading from "@/app/admin/(panel)/loading";
import ProductImage from "@/components/ProductImage";
import { getAdminProducts } from "@/lib/admin-products";

async function ProductsList() {
  const products = await getAdminProducts();

  if (products.length === 0) {
    return (
      <p className="py-24 text-center text-muted">
        لسا ما في منتجات. ضيفي أول واحد!
      </p>
    );
  }

  return (
    <ul className="mt-6 divide-y divide-ink/10 rounded-lg border border-ink/10 bg-surface">
      {products.map((product) => {
        const stock = product.product_variants.reduce(
          (sum, variant) => sum + variant.stock,
          0,
        );

        return (
          <li key={product.id}>
            <Link
              href={`/admin/products/${product.id}`}
              className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-cream/40 md:px-6"
            >
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-cream/50">
                <ProductImage
                  path={product.product_images[0]?.path}
                  alt=""
                  sizes="64px"
                  logoClassName="w-10"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{product.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {product.sale_price ?? product.price} ₪
                  {product.sale_price && " (عليه خصم)"}
                </p>
              </div>
              <div className="shrink-0 text-left text-sm">
                {!product.is_visible && (
                  <p className="font-medium text-muted">مخفي</p>
                )}
                {stock === 0 ? (
                  <p className="font-medium text-error">نفدت الكمية</p>
                ) : (
                  <p>
                    {product.made_to_order ? "شغل بالطلب" : `باقي ${stock}`}
                  </p>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function ProductsPage() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">المنتجات</h1>
        <Link
          href="/admin/products/new"
          className="flex min-h-11 items-center gap-2 rounded-md bg-action px-5 font-medium text-white transition-colors hover:bg-action-dark"
        >
          <Plus size={18} />
          منتج جديد
        </Link>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <ProductsList />
      </Suspense>
    </>
  );
}
