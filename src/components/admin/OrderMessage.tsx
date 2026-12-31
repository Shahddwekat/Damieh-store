"use client";

import { MessageCircle } from "lucide-react";
import type { OrderStatus } from "@/lib/order-status";
import { getWhatsAppLink, getWhatsAppNumbers } from "@/lib/whatsapp";

type OrderMessageProps = {
  orderId: string;
  orderNumber: number;
  status: OrderStatus;
  name: string;
  phone: string;
  total: number;
};

// A ready WhatsApp message for each status. The admin sends it herself.
export default function OrderMessage({
  orderId,
  orderNumber,
  status,
  name,
  phone,
  total,
}: OrderMessageProps) {
  const [number, otherNumber] = getWhatsAppNumbers(phone);

  const news: Record<OrderStatus, string> = {
    new: `وصلنا طلبك رقم ${orderNumber}، والمجموع ${total} ₪ عند الاستلام. بنأكده؟`,
    confirmed: `طلبك رقم ${orderNumber} تأكد، وعم نجهزه إلك.`,
    shipped: `طلبك رقم ${orderNumber} صار مع التوصيل. المطلوب عند الاستلام ${total} ₪.`,
    delivered: `بنتمنى يكون عجبك طلبك رقم ${orderNumber} ♡ إذا في أي ملاحظة، احكيلنا.`,
    cancelled: `طلبك رقم ${orderNumber} انلغى. إذا بدك أي مساعدة، احكيلنا.`,
  };
  const hasLink = status !== "delivered" && status !== "cancelled";

  function send(to: string) {
    const lines = [`مرحبا ${name}، معك ضَمّة.`, news[status]];
    if (hasLink) {
      lines.push(`تابعي طلبك من هون: ${window.location.origin}/order/${orderId}`);
    }
    window.open(
      getWhatsAppLink(to, lines.join("\n")),
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="mt-5 border-t border-ink/10 pt-5">
      <h2 className="text-xl font-bold">خبّري الزبونة</h2>
      <p className="mt-2 rounded-md bg-cream/60 p-3 text-sm leading-6">
        {news[status]}
        {hasLink && (
          <span className="block text-muted">ومعها رابط التتبع.</span>
        )}
      </p>
      <button
        type="button"
        onClick={() => send(number)}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-white"
      >
        <MessageCircle size={18} />
        ابعتيها عالواتساب
      </button>
      {otherNumber && (
        <button
          type="button"
          onClick={() => send(otherNumber)}
          className="mt-1 min-h-11 w-full text-sm text-muted underline underline-offset-4 hover:text-action"
        >
          ما فتح الرقم؟ جربي مقدمة {otherNumber.slice(0, 3)}
        </button>
      )}
    </div>
  );
}
