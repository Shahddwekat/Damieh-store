import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import Fresh from "@/components/admin/Fresh";
import CategoriesForm from "@/components/admin/CategoriesForm";
import { getAdminCategoryDetails } from "@/lib/admin-store";

async function Categories() {
  const categories = await getAdminCategoryDetails();
  return (
    <Fresh>
      <CategoriesForm categories={categories} />
    </Fresh>
  );
}

export default function CategoriesPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">الأقسام</h1>
      <Suspense fallback={<AdminLoading />}>
        <Categories />
      </Suspense>
    </>
  );
}
