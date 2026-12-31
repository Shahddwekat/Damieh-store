import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import ProductForm from "@/components/admin/ProductForm";
import { getAdminCategories, getAdminProduct } from "@/lib/admin-products";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

async function EditProduct({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProduct(id),
    getAdminCategories(),
  ]);

  // The key starts a fresh form whenever the saved product changes
  return (
    <>
      <ProductForm
        key={JSON.stringify(product)}
        product={product}
        categories={categories}
      />
      <DeleteProductButton id={product.id} name={product.name} />
    </>
  );
}

export default function EditProductPage({ params }: EditProductPageProps) {
  return (
    <>
      <h1 className="text-3xl font-bold">تعديل المنتج</h1>
      <Suspense fallback={<AdminLoading />}>
        <EditProduct params={params} />
      </Suspense>
    </>
  );
}
