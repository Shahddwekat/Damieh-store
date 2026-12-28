import { Suspense } from "react";
import Link from "next/link";
import AdminLoading from "@/app/admin/(panel)/loading";
import { getDashboard } from "@/lib/admin-store";

const card = "rounded-lg border border-ink/10 bg-surface p-5 md:p-6";

async function Dashboard() {
  const data = await getDashboard();

  const orderCards = [
    { label: "طلبات جديدة", value: data.newOrders, status: "new" },
    { label: "مؤكدة وبدها توصيل", value: data.toShip, status: "confirmed" },
  ];
  const salesCards = [
    { label: "مبيعات آخر 7 أيام", value: data.weekSales, orders: data.weekOrders },
    { label: "مبيعات آخر 30 يوم", value: data.monthSales, orders: data.monthOrders },
  ];

  return (
    <>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {orderCards.map(({ label, value, status }) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}`}
            className={`${card} transition-colors hover:border-brand`}
          >
            <p className="text-muted">{label}</p>
            <p className="mt-2 text-4xl font-bold">{value}</p>
            <p className="mt-2 text-sm underline underline-offset-4">شوفيها</p>
          </Link>
        ))}
        {salesCards.map(({ label, value, orders }) => (
          <div key={label} className={card}>
            <p className="text-muted">{label}</p>
            <p className="mt-2 text-4xl font-bold">
              {value.toLocaleString("en-US")} ₪
            </p>
            <p className="mt-2 text-sm text-muted">عدد الطلبات: {orders}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        المبيعات بدون سعر التوصيل وبدون الطلبات الملغية.
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-xl font-bold">قرّبت تخلص</h2>
          {data.lowStock.length === 0 ? (
            <p className="mt-4 text-muted">كل القطع كميتها منيحة.</p>
          ) : (
            <ul className="mt-2 divide-y divide-ink/10">
              {data.lowStock.map((item) => (
                <li key={JSON.stringify([item.productId, item.color, item.size])}>
                  <Link
                    href={`/admin/products/${item.productId}`}
                    className="flex min-h-12 items-center justify-between gap-4 py-2 hover:text-action"
                  >
                    <span>
                      {[item.name, item.color, item.size]
                        .filter(Boolean)
                        .join("، ")}
                    </span>
                    <span
                      className={`shrink-0 text-sm font-medium ${item.stock === 0 ? "text-error" : ""}`}
                    >
                      {item.stock === 0 ? "نفدت" : `باقي ${item.stock}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={card}>
          <h2 className="text-xl font-bold">الأكثر مبيعاً بآخر 30 يوم</h2>
          {data.topProducts.length === 0 ? (
            <p className="mt-4 text-muted">لسا ما في مبيعات.</p>
          ) : (
            <ol className="mt-2 divide-y divide-ink/10">
              {data.topProducts.map((product) => (
                <li
                  key={product.name}
                  className="flex min-h-12 items-center justify-between gap-4 py-2"
                >
                  <span>{product.name}</span>
                  <span className="shrink-0 text-sm text-muted">
                    عدد القطع: {product.quantity}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">أهلاً فيكِ</h1>
      <Suspense fallback={<AdminLoading />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
