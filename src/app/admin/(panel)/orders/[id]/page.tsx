import { Suspense } from "react";
import Link from "next/link";
import { MessageCircle, Pencil, Phone, Printer } from "lucide-react";
import AdminLoading from "@/app/admin/(panel)/loading";
import OrderStatusForm from "@/components/admin/OrderStatusForm";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDate, getOrder } from "@/lib/admin";
import { roundMoney } from "@/lib/money";
import { canEditOrder } from "@/lib/order-status";

type AdminOrderPageProps = {
  params: Promise<{ id: string }>;
};

// WhatsApp needs the country code. Numbers saved as 05... don't say if they
// are 970 or 972, so those only get a call button.
function getWhatsAppLink(phone: string, message: string) {
  const digits = phone.replace("+", "");
  return digits.startsWith("97")
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : undefined;
}

const sideLink =
  "flex min-h-11 items-center gap-3 font-medium hover:text-action";

async function OrderDetails({ params }: AdminOrderPageProps) {
  const { id } = await params;
  const order = await getOrder(id);
  const whatsAppLink = getWhatsAppLink(
    order.phone,
    `مرحبا ${order.customer_name}، معك ضَمّة بخصوص طلبك رقم ${order.order_number}`,
  );

  const details = [
    ["رقم ثاني", order.alternative_phone],
    ["المنطقة", order.region_name],
    ["المدينة أو القرية", order.city],
    ["العنوان", order.address],
    ["علامة قريبة", order.landmark],
    ["ملاحظات", order.notes],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-bold">طلب رقم {order.order_number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-2 text-muted">{formatDate(order.created_at)}</p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-ink/10 bg-surface p-6">
            <h2 className="text-xl font-bold">المنتجات</h2>
            <ul className="mt-4 space-y-4">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.product_name}</p>
                    <p className="text-sm text-muted">
                      {[item.color_name, item.size, `الكمية ${item.quantity}`]
                        .filter(Boolean)
                        .join("، ")}
                    </p>
                  </div>
                  <span className="shrink-0">
                    {roundMoney(item.unit_price * item.quantity)} ₪
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-3 border-t border-ink/10 pt-4">
              <div className="flex justify-between">
                <dt>المجموع الفرعي</dt>
                <dd>{order.subtotal} ₪</dd>
              </div>
              <div className="flex justify-between">
                <dt>التوصيل</dt>
                <dd>{order.delivery_fee} ₪</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt>
                    خصم الكوبون <bdi dir="ltr">{order.coupon_code}</bdi>
                  </dt>
                  <dd>
                    <bdi dir="ltr">-{order.discount}</bdi> ₪
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-xl font-bold">
                <dt>المطلوب عند الاستلام</dt>
                <dd>{order.total} ₪</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-ink/10 bg-surface p-6">
            <h2 className="text-xl font-bold">الزبونة</h2>
            <p className="mt-4 text-lg font-medium">{order.customer_name}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={`tel:${order.phone}`}
                className="flex min-h-11 items-center gap-2 rounded-md border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-white"
              >
                <Phone size={18} />
                <span dir="ltr">{order.phone}</span>
              </a>
              {whatsAppLink && (
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center gap-2 rounded-md border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-white"
                >
                  <MessageCircle size={18} />
                  واتساب
                </a>
              )}
            </div>
            <dl className="mt-6 space-y-3">
              {details.map(([label, value]) => (
                <div key={label} className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  <dt className="text-muted">{label}</dt>
                  <dd className="whitespace-pre-line break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="rounded-lg border border-ink/10 bg-surface p-6">
          <h2 className="text-xl font-bold">حالة الطلب</h2>
          <OrderStatusForm orderId={order.id} status={order.status} />

          <div className="mt-4 border-t border-ink/10 pt-3">
            {canEditOrder(order.status) && (
              <Link href={`/admin/orders/${order.id}/edit`} className={sideLink}>
                <Pencil size={18} />
                عدّلي الطلب
              </Link>
            )}
            <Link href={`/admin/orders/${order.id}/label`} className={sideLink}>
              <Printer size={18} />
              ملصق التوصيل
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

export default function AdminOrderPage({ params }: AdminOrderPageProps) {
  return (
    <>
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:underline"
      >
        كل الطلبات
      </Link>
      <Suspense fallback={<AdminLoading />}>
        <OrderDetails params={params} />
      </Suspense>
    </>
  );
}
