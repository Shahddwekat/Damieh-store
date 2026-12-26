import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import ProductForm from "@/components/admin/ProductForm";
import { getAdminCategories } from "@/lib/admin-products";

async function NewProduct() {
  const categories = await getAdminCategories();
  return <ProductForm categories={categories} />;
}

export default function NewProductPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">منتج جديد</h1>
      <Suspense fallback={<AdminLoading />}>
        <NewProduct />
      </Suspense>
    </>
  );
}
