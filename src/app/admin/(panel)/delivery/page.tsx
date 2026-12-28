import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import Fresh from "@/components/admin/Fresh";
import DeliveryForm from "@/components/admin/DeliveryForm";
import { getAdminRegions } from "@/lib/admin-store";

async function Delivery() {
  const regions = await getAdminRegions();
  return (
    <Fresh>
      <DeliveryForm regions={regions} />
    </Fresh>
  );
}

export default function DeliveryPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">التوصيل</h1>
      <Suspense fallback={<AdminLoading />}>
        <Delivery />
      </Suspense>
    </>
  );
}
