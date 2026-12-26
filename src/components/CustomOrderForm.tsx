"use client";

import type { FormEvent } from "react";
import { MessageCircle } from "lucide-react";

const field =
  "mt-2 min-h-12 w-full rounded-md border border-ink/20 bg-surface px-4 py-3";

type CustomOrderFormProps = {
  whatsappNumber: string;
};

export default function CustomOrderForm({
  whatsappNumber,
}: CustomOrderFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();

    const colors = read("colors");
    const size = read("size");
    const date = read("date");

    const message = [
      "مرحبا ضَمّة، بدي أطلب كروشيه خاص:",
      `الاسم: ${read("name")}`,
      `الفكرة: ${read("idea")}`,
      colors && `الألوان: ${colors}`,
      size && `الحجم: ${size}`,
      date && `بدي إياها قبل: ${date}`,
    ]
      .filter(Boolean)
      .join("\n");

    // Until the number is set, WhatsApp opens and lets you pick a contact
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
      <label className="block font-medium">
        اسمك
        <input
          type="text"
          name="name"
          required
          pattern=".*\S.*"
          maxLength={80}
          autoComplete="name"
          className={field}
        />
      </label>

      <label className="block font-medium">
        شو بدك نعملك؟
        <textarea
          name="idea"
          required
          minLength={5}
          maxLength={600}
          rows={4}
          placeholder="مثلاً: حقيبة صغيرة عليها وردة"
          className={field}
        />
      </label>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block font-medium">
          الألوان <span className="font-normal text-muted">(اختياري)</span>
          <input type="text" name="colors" maxLength={120} className={field} />
        </label>

        <label className="block font-medium">
          الحجم <span className="font-normal text-muted">(اختياري)</span>
          <input type="text" name="size" maxLength={120} className={field} />
        </label>
      </div>

      <label className="block font-medium">
        بدك إياها قبل تاريخ معيّن؟{" "}
        <span className="font-normal text-muted">(اختياري)</span>
        <input type="date" name="date" className={field} />
      </label>

      <button
        type="submit"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark"
      >
        <MessageCircle size={20} />
        كمّلي على واتساب
      </button>

      <p className="text-center text-sm text-muted">
        عندك صورة للفكرة؟ ابعتيها بالمحادثة بعد ما يفتح واتساب.
      </p>
    </form>
  );
}
