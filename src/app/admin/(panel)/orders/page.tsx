import { Suspense } from "react";
import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import AdminLoading from "@/app/admin/(panel)/loading";
import { formatDate, getOrders } from "@/lib/admin";
import { erasedName } from "@/lib/reports";
import { isOrderStatus, orderStatuses } from "@/lib/order-status";

type OrdersPageProps = {
  searchParams: Promise<{ status?: string; page?: string }>;
};

function getOrdersUrl(status: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/admin/orders?${text}` : "/admin/orders";
}

async function OrdersList({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const status = isOrderStatus(params.status) ? params.status : undefined;
  const page = Math.max(1, Math.trunc(Number(params.page)) || 1);
  const { orders, hasNextPage } = await getOrders(status, page);

  return (
    <>
      <nav aria-label="حالة الطلبات" className="-mx-4 mt-6 overflow-x-auto px-4">
        <div className="flex w-max gap-6">
          {[["", "الكل"], ...Object.entries(orderStatuses)].map(
            ([value, label]) => {
              const isActive = value === (status ?? "");
              return (
                <Link
                  key={value}
                  href={getOrdersUrl(value, 1)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center border-b-2 ${
                    isActive
                      ? "border-brand font-bold"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              );
            },
          )}
        </div>
      </nav>

      {orders.length === 0 ? (
        <p className="py-24 text-center text-muted">ما في طلبات هون لسا.</p>
      ) : (
        <ul className="mt-6 divide-y divide-ink/10 rounded-lg border border-ink/10 bg-surface">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/orders/${order.id}`}
                className="flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-cream/40 md:px-6"
              >
                <div className="min-w-0">
                  <p className="font-bold">
                    {order.order_number} · {order.customer_name || erasedName}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {[order.city, order.region_name].filter(Boolean).join("، ")}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2 md:flex-row-reverse md:items-center md:gap-6">
                  <StatusBadge status={order.status} />
                  <span className="font-bold">{order.total} ₪</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {(page > 1 || hasNextPage) && (
        <nav aria-label="صفحات الطلبات" className="mt-6 flex justify-between">
          {page > 1 ? (
            <Link
              href={getOrdersUrl(status, page - 1)}
              className="flex min-h-11 items-center underline underline-offset-4"
            >
              الأحدث
            </Link>
          ) : (
            <span />
          )}
          {hasNextPage && (
            <Link
              href={getOrdersUrl(status, page + 1)}
              className="flex min-h-11 items-center underline underline-offset-4"
            >
              الأقدم
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function OrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <>
      <h1 className="text-3xl font-bold">الطلبات</h1>
      <Suspense fallback={<AdminLoading />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
