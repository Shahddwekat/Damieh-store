import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import AdminLoading from "@/app/admin/(panel)/loading";
import EraseCustomers from "@/components/admin/EraseCustomers";
import ReportControls from "@/components/admin/ReportControls";
import PrintLogo from "@/components/admin/PrintLogo";
import { getAdminSettings } from "@/lib/admin-store";
import { orderStatuses } from "@/lib/order-status";
import {
  erasedName,
  formatMonth,
  getMonths,
  getOldCustomers,
  getSalesReport,
  readMonth,
} from "@/lib/reports";

type ReportsPageProps = {
  searchParams: Promise<{ month?: string; names?: string }>;
};

const box =
  "overflow-x-auto rounded-lg border border-ink/10 bg-surface print:overflow-visible print:rounded-none print:border-0";
const table =
  "w-full text-start [&_td]:px-3 [&_td]:py-3 [&_td]:align-top [&_th]:px-3 [&_th]:py-3 [&_th]:text-start [&_tr]:break-inside-avoid print:text-xs print:[&_td]:py-1.5 print:[&_th]:py-1.5";

function shortDay(day: string) {
  const [, month, date] = day.split("-").map(Number);
  return `${date}/${month}`;
}

async function Report({ searchParams }: ReportsPageProps) {
  // The current month must come from the visit, not from when the site was built
  await connection();
  const params = await searchParams;
  const month = readMonth(params.month);
  const hasNames = params.names !== "0";
  const { orders, others, totals, firstMonth } = await getSalesReport(month);

  const summary = [
    { label: "المبيعات", value: `${totals.sales} ₪` },
    { label: "طلبات وصلت", value: totals.orders },
    { label: "عدد القطع", value: totals.pieces },
    { label: "كل المدفوع مع التوصيل", value: `${totals.total} ₪` },
  ];

  return (
    <>
      <ReportControls
        month={month}
        months={getMonths(firstMonth).map((value) => ({
          value,
          label: formatMonth(value),
        }))}
        hasNames={hasNames}
      />

      {/* From here down is what gets printed: black on white, on A4 */}
      <article className="mt-8 print:mt-0 print:text-black">
        <style>{"@page { size: A4; margin: 14mm; }"}</style>
        <div className="hidden items-center justify-between border-b-2 border-black pb-3 print:flex">
          <PrintLogo />
          <p className="text-xl font-bold">مبيعات {formatMonth(month)}</p>
        </div>

        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 print:mt-4 print:grid-cols-4">
          {summary.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg border border-ink/10 bg-surface p-5 print:border-black/30 print:p-3"
            >
              <dt className="text-muted print:text-xs print:text-black">
                {label}
              </dt>
              <dd className="mt-1 text-2xl font-bold print:text-lg">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted print:text-xs print:text-black">
          المبيعات بعد الخصم وبدون التوصيل. كل طلب محسوب بالشهر اللي وصل فيه.
        </p>

        <h2 className="mt-8 text-xl font-bold print:mt-5 print:text-base">
          الطلبات اللي وصلت
        </h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-muted">ما في طلبات وصلت بهالشهر.</p>
        ) : (
          <div className={`${box} mt-3`}>
            <table className={`${table} min-w-2xl print:min-w-0`}>
              <thead className="border-b border-ink/20 print:border-black">
                <tr>
                  <th>الطلب</th>
                  <th>وصل</th>
                  {hasNames && <th>الزبونة</th>}
                  <th>الأغراض</th>
                  <th>الخصم</th>
                  <th>التوصيل</th>
                  <th>المدفوع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 print:divide-black/20">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-bold underline-offset-4 hover:underline"
                      >
                        {order.number}
                      </Link>
                    </td>
                    <td>{shortDay(order.day)}</td>
                    {hasNames && <td>{order.customer || erasedName}</td>}
                    <td>
                      <ul className="space-y-1">
                        {order.items.map((item, index) => (
                          <li key={index}>
                            {[
                              item.name,
                              item.color,
                              item.size,
                              `الكمية ${item.quantity}`,
                              `${item.price} ₪`,
                            ]
                              .filter(Boolean)
                              .join("، ")}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="whitespace-nowrap">{order.discount} ₪</td>
                    <td className="whitespace-nowrap">{order.deliveryFee} ₪</td>
                    <td className="whitespace-nowrap font-bold">
                      {order.total} ₪
                    </td>
                  </tr>
                ))}
                {/* Not in <tfoot>, because that repeats on every printed page */}
                <tr className="font-bold">
                  <td colSpan={hasNames ? 4 : 3}>المجموع</td>
                  <td className="whitespace-nowrap">{totals.discount} ₪</td>
                  <td className="whitespace-nowrap">{totals.deliveryFee} ₪</td>
                  <td className="whitespace-nowrap">{totals.total} ₪</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {others.length > 0 && (
          <>
            <h2 className="mt-8 text-xl font-bold print:mt-5 print:text-base">
              طلبات لسا ما وصلت أو انلغت
            </h2>
            <p className="mt-1 text-sm text-muted print:text-xs print:text-black">
              انطلبت بهالشهر، ومش محسوبة بالمبيعات.
            </p>
            <div className={`${box} mt-3`}>
              <table className={table}>
                <thead className="border-b border-ink/20 print:border-black">
                  <tr>
                    <th>الطلب</th>
                    <th>التاريخ</th>
                    {hasNames && <th>الزبونة</th>}
                    <th>الحالة</th>
                    <th>المجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 print:divide-black/20">
                  {others.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-bold underline-offset-4 hover:underline"
                        >
                          {order.number}
                        </Link>
                      </td>
                      <td>{shortDay(order.day)}</td>
                      {hasNames && <td>{order.customer || erasedName}</td>}
                      <td>{orderStatuses[order.status]}</td>
                      <td className="whitespace-nowrap">{order.total} ₪</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </article>
    </>
  );
}

async function OldCustomers() {
  const [{ count, months }, settings] = await Promise.all([
    getOldCustomers(),
    getAdminSettings(),
  ]);

  return (
    <section
      id="old-customers"
      className="mt-12 rounded-lg border border-ink/10 bg-surface p-5 md:p-6 print:hidden"
    >
      <h2 className="text-xl font-bold">بيانات الزباين القديمة</h2>
      <p className="mt-2 max-w-2xl leading-7 text-muted">
        الطلبات اللي وصلت أو انلغت من أكثر من {settings.erase_months} شهر. بينمسح
        الاسم والأرقام والعنوان والملاحظات، وبتضل الأغراض والمبالغ بالتقارير.
        المدة بتتغيّر من{" "}
        <Link
          href="/admin/settings"
          className="underline underline-offset-4 hover:text-action"
        >
          الإعدادات
        </Link>
        .
      </p>
      {count === 0 ? (
        <p className="mt-4 font-medium">ما في بيانات قديمة هلأ.</p>
      ) : (
        <>
          <p className="mt-4 font-medium">عدد الطلبات: {count}</p>
          {months.length > 0 && (
            <div className="mt-2">
              <p>إذا بدك الأسماء بالتقارير، نزّلي هالشهور قبل ما تمسحي:</p>
              <ul className="flex flex-wrap gap-x-5">
                {months.map((month) => (
                  <li key={month}>
                    <a
                      href={`/admin/reports/excel?month=${month}`}
                      download
                      className="flex min-h-11 items-center underline underline-offset-4 hover:text-action"
                    >
                      {formatMonth(month)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <EraseCustomers count={count} />
        </>
      )}
    </section>
  );
}

export default function ReportsPage({ searchParams }: ReportsPageProps) {
  return (
    <>
      <h1 className="text-3xl font-bold print:hidden">التقارير</h1>
      <Suspense fallback={<AdminLoading />}>
        <Report searchParams={searchParams} />
        <OldCustomers />
      </Suspense>
    </>
  );
}
