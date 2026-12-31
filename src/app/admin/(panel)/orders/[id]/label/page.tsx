import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminLoading from "@/app/admin/(panel)/loading";
import PrintButton from "@/components/admin/PrintButton";
import PrintLogo from "@/components/admin/PrintLogo";
import { getOrder } from "@/lib/admin";

type LabelPageProps = {
  params: Promise<{ id: string }>;
};

async function Label({ params }: LabelPageProps) {
  const { id } = await params;
  const order = await getOrder(id);
  // Nothing to write on it after the address was erased
  if (order.erased_at) notFound();
  const pieces = order.order_items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <style>{"@page { size: 100mm 150mm; margin: 0; }"}</style>

      <div className="print:hidden">
        <Link
          href={`/admin/orders/${order.id}`}
          className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:underline"
        >
          رجوع للطلب
        </Link>
        <h1 className="mt-4 text-3xl font-bold">ملصق التوصيل</h1>
        <p className="mb-6 mt-2 max-w-md leading-7 text-muted">
          مقاس الملصق 10×15 سم. للطباعة على ورقة عادية، اختاري A4 من شاشة الطباعة.
        </p>
        <PrintButton />
      </div>

      {/* Black on white, so any printer prints it clearly */}
      <article className="mt-8 flex min-h-[150mm] w-[100mm] max-w-full flex-col border border-dashed border-ink/40 bg-white p-[6mm] text-black print:mt-0 print:min-h-0 print:border-0">
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <PrintLogo />
          <div className="text-left">
            <p className="text-sm">طلب رقم</p>
            <p className="text-2xl font-bold">{order.order_number}</p>
          </div>
        </div>

        <div className="space-y-2 py-4">
          <p className="text-xl font-bold">{order.customer_name}</p>
          <p className="text-xl font-bold">
            <bdi dir="ltr">{order.phone}</bdi>
          </p>
          {order.alternative_phone && (
            <p>
              رقم ثاني: <bdi dir="ltr">{order.alternative_phone}</bdi>
            </p>
          )}
          <p className="text-lg font-bold">
            {order.city}، {order.region_name}
          </p>
          <p className="break-words leading-7">{order.address}</p>
          {order.landmark && (
            <p className="break-words leading-7">علامة قريبة: {order.landmark}</p>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between border-t-2 border-black pt-3">
          <p>عدد القطع: {pieces}</p>
          <div className="text-left">
            <p className="text-sm">المطلوب عند الاستلام</p>
            <p className="text-3xl font-bold">{order.total} ₪</p>
          </div>
        </div>
      </article>
    </>
  );
}

export default function LabelPage({ params }: LabelPageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Label params={params} />
    </Suspense>
  );
}
