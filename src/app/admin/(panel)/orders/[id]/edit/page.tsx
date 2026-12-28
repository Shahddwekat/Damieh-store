import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminLoading from "@/app/admin/(panel)/loading";
import Fresh from "@/components/admin/Fresh";
import OrderEditForm from "@/components/admin/OrderEditForm";
import { getOrder } from "@/lib/admin";
import { getAdminRegions, getSellableProducts } from "@/lib/admin-store";
import { canEditOrder } from "@/lib/order-status";

type EditOrderPageProps = {
  params: Promise<{ id: string }>;
};

async function EditOrder({ params }: EditOrderPageProps) {
  const { id } = await params;
  const [order, regions, products] = await Promise.all([
    getOrder(id),
    getAdminRegions(),
    getSellableProducts(),
  ]);
  if (!canEditOrder(order.status)) redirect(`/admin/orders/${id}`);

  return (
    <>
      <h1 className="text-3xl font-bold">تعديل طلب رقم {order.order_number}</h1>
      <Fresh>
        <OrderEditForm
          key={JSON.stringify(order)}
          order={order}
          regions={regions}
          products={products}
        />
      </Fresh>
    </>
  );
}

export default function EditOrderPage({ params }: EditOrderPageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <EditOrder params={params} />
    </Suspense>
  );
}
