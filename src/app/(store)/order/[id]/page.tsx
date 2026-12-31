import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import CopyLinkButton from "@/components/CopyLinkButton";
import OrderProgress from "@/components/OrderProgress";
import { roundMoney } from "@/lib/money";
import type { OrderStatus } from "@/lib/order-status";
import { getOrderSummary, getSettings } from "@/lib/store-data";

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "طلبك | ضَمّة",
  robots: { index: false },
};

const news: Record<OrderStatus, { title: string; text: string }> = {
  new: {
    title: "وصلنا طلبك، شكراً إلك ♡",
    text: "رح نتواصل معك على رقمك لنأكد الطلب وموعد التوصيل.",
  },
  confirmed: {
    title: "طلبك تأكد ♡",
    text: "عم نجهزه إلك، وبنخبرك لما يطلع للتوصيل.",
  },
  shipped: {
    title: "طلبك بالطريق ♡",
    text: "خلّي موبايلك قريب، شركة التوصيل ممكن تتصل فيك.",
  },
  delivered: {
    title: "وصل طلبك ♡",
    text: "بنتمنى يكون عجبك. إذا في أي ملاحظة، احكيلنا.",
  },
  cancelled: {
    title: "هالطلب انلغى",
    text: "إذا انلغى بالغلط أو بدك تطلبي من جديد، احكيلنا.",
  },
};

async function OrderDetails({ params }: OrderPageProps) {
  const { id } = await params;
  const [order, { whatsappNumber }] = await Promise.all([
    getOrderSummary(id),
    getSettings(),
  ]);

  if (!order) notFound();

  const { title, text } = news[order.status];

  const message = encodeURIComponent(
    `مرحبا ضَمّة، بخصوص طلبي رقم ${order.orderNumber}`,
  );

  return (
    <>
      <h1 className="text-center text-3xl font-bold md:text-4xl">
        {title}
      </h1>
      <p className="mt-4 text-center text-lg">
        رقم الطلب: <strong>{order.orderNumber}</strong>
      </p>
      <p className="mt-2 text-center leading-8 text-muted">
        {text}
      </p>

      {order.status !== "cancelled" && (
        <>
          <OrderProgress order={order} />
          {order.status !== "delivered" && (
            <p className="mt-6 text-center text-sm leading-7 text-muted">
              احفظي رابط هالصفحة، وارجعي عليها بأي وقت لتشوفي وين وصل طلبك.
              <br />
              <CopyLinkButton />
            </p>
          )}
        </>
      )}

      <section className="mt-10 rounded-lg border border-ink/15 bg-white/40 p-6">
        <h2 className="text-xl font-bold">ملخّص الطلب</h2>
        <ul className="mt-4 space-y-4">
          {order.items.map((item, index) => (
            <li key={index} className="flex justify-between gap-4">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted">
                  {[item.color, item.size, `الكمية ${item.quantity}`]
                    .filter(Boolean)
                    .join("، ")}
                </p>
              </div>
              <span className="shrink-0">{roundMoney(item.price * item.quantity)} ₪</span>
            </li>
          ))}
        </ul>

        <dl className="mt-6 space-y-3 border-t border-ink/15 pt-6">
          <div className="flex justify-between">
            <dt>المجموع الفرعي</dt>
            <dd>{order.subtotal} ₪</dd>
          </div>
          <div className="flex justify-between">
            <dt>التوصيل</dt>
            <dd>{order.deliveryFee} ₪</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt>الخصم</dt>
              <dd>
                <bdi dir="ltr">-{order.discount}</bdi> ₪
              </dd>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold">
            <dt>المجموع عند الاستلام</dt>
            <dd>{order.total} ₪</dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {whatsappNumber && (
          <a
            href={`https://wa.me/${whatsappNumber}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md border border-ink font-medium transition-colors hover:bg-ink hover:text-white"
          >
            <MessageCircle size={20} />
            تواصلي معنا
          </a>
        )}
        <Link
          href="/shop"
          className="flex min-h-12 flex-1 items-center justify-center rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark"
        >
          كمّلي تسوّق
        </Link>
      </div>
    </>
  );
}

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-12 md:py-16">
      <Suspense
        fallback={
          <p role="status" className="py-24 text-center text-muted">
            جاري تحميل طلبك...
          </p>
        }
      >
        <OrderDetails params={params} />
      </Suspense>
    </main>
  );
}
