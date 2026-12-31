import writeExcelFile from "write-excel-file/node";
import { orderStatuses } from "@/lib/order-status";
import { roundMoney } from "@/lib/money";
import { erasedName, formatMonth, getSalesReport, readMonth } from "@/lib/reports";

const money = "#,##0.00";

function title(value: string) {
  return { value, fontWeight: "bold" as const, backgroundColor: "#f4e6d8" };
}

function price(value: number) {
  return { value, format: money };
}

function date(day: string) {
  return { value: new Date(`${day}T00:00:00Z`), format: "yyyy-mm-dd" };
}

// Downloads one month as an Excel file: ?month=2027-01, and &names=0 to leave
// the customers out
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const month = readMonth(params.get("month"));
  const hasNames = params.get("names") !== "0";
  const { orders, others, totals } = await getSalesReport(month);

  // The customer's column, when it is wanted
  const name = <T,>(cell: T) => (hasNames ? [cell] : []);
  const nameWidth = name({ width: 24 });
  const sheet = { rightToLeft: true, stickyRowsCount: 1 };

  const file = await writeExcelFile([
    {
      ...sheet,
      sheet: "المبيعات",
      orientation: "landscape",
      columns: [
        { width: 11 }, { width: 13 }, ...nameWidth, { width: 30 },
        { width: 16 }, { width: 16 }, { width: 9 }, { width: 12 }, { width: 12 },
      ],
      data: [
        [
          title("رقم الطلب"), title("تاريخ الوصول"), ...name(title("الزبونة")),
          title("الغرض"), title("اللون"), title("المقاس أو الموديل"),
          title("الكمية"), title("السعر ₪"), title("المجموع ₪"),
        ],
        ...orders.flatMap((order) =>
          order.items.map((item) => [
            order.number,
            date(order.day),
            ...name(order.customer || erasedName),
            item.name,
            item.color,
            item.size,
            item.quantity,
            price(item.price),
            price(roundMoney(item.price * item.quantity)),
          ]),
        ),
      ],
    },
    {
      ...sheet,
      sheet: "الطلبات",
      orientation: "landscape",
      columns: [
        { width: 11 }, { width: 13 }, ...nameWidth, { width: 18 },
        { width: 12 }, { width: 12 }, { width: 12 }, { width: 14 },
      ],
      data: [
        [
          title("رقم الطلب"), title("تاريخ الوصول"), ...name(title("الزبونة")),
          title("المنطقة"), title("الأغراض ₪"), title("الخصم ₪"),
          title("التوصيل ₪"), title("المدفوع ₪"),
        ],
        ...orders.map((order) => [
          order.number,
          date(order.day),
          ...name(order.customer || erasedName),
          order.region,
          price(order.subtotal),
          price(order.discount),
          price(order.deliveryFee),
          price(order.total),
        ]),
      ],
    },
    {
      rightToLeft: true,
      sheet: "الملخص",
      columns: [{ width: 34 }, { width: 16 }],
      data: [
        [title("مبيعات ضَمّة"), title(formatMonth(month))],
        ["عدد الطلبات اللي وصلت", totals.orders],
        ["عدد القطع", totals.pieces],
        ["سعر الأغراض ₪", price(totals.subtotal)],
        ["الخصومات ₪", price(totals.discount)],
        ["المبيعات بعد الخصم ₪", { ...price(totals.sales), fontWeight: "bold" }],
        ["التوصيل ₪", price(totals.deliveryFee)],
        ["كل المدفوع مع التوصيل ₪", price(totals.total)],
      ],
    },
    {
      ...sheet,
      sheet: "ما وصلت أو ملغية",
      columns: [
        { width: 11 }, { width: 13 }, ...nameWidth, { width: 14 }, { width: 14 },
      ],
      data: [
        [
          title("رقم الطلب"), title("تاريخ الطلب"), ...name(title("الزبونة")),
          title("الحالة"), title("المجموع ₪"),
        ],
        ...others.map((order) => [
          order.number,
          date(order.day),
          ...name(order.customer || erasedName),
          orderStatuses[order.status],
          price(order.total),
        ]),
      ],
    },
  ]).toArrayBuffer();

  return new Response(file, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="damieh-sales-${month}.xlsx"`,
      // It has customers' names, so no browser or server keeps a copy
      "Cache-Control": "private, no-store",
    },
  });
}
