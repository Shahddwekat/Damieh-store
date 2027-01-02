import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import Fresh from "@/components/admin/Fresh";
import StorePageForm from "@/components/admin/StorePageForm";
import { getAdminStorePages } from "@/lib/admin-store";

async function StorePages() {
  const pages = await getAdminStorePages();
  return (
    <Fresh>
      <div className="mt-6 max-w-3xl space-y-4">
        {pages.map((page) => (
          <StorePageForm key={page.slug} page={page} />
        ))}
      </div>
    </Fresh>
  );
}

export default function StorePagesPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">صفحات المتجر</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted">
        عبّي الفراغات اللي بين [ ] وشيلي الأقواس، وبعدها اظهري الصفحة. السطر اللي
        بيبدأ بـ # بيصير عنوان، واللي بيبدأ بـ - بيصير نقطة.
      </p>
      <Suspense fallback={<AdminLoading />}>
        <StorePages />
      </Suspense>
    </>
  );
}
