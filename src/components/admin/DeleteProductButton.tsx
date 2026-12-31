"use client";

import { deleteProduct } from "@/app/admin/(panel)/actions";
import { useSave } from "@/components/admin/useSave";

type DeleteProductButtonProps = {
  id: number;
  name: string;
};

// On the product's own page. When it is done, the list of products opens.
export default function DeleteProductButton({
  id,
  name,
}: DeleteProductButtonProps) {
  const { save, isSaving, message } = useSave();

  return (
    <section className="mt-10 border-t border-ink/15 pt-6">
      <h2 className="text-xl font-bold">حذف المنتج</h2>
      <p className="mt-2 max-w-xl leading-7 text-muted">
        بينحذف مع صوره وكمياته، وما بيرجع. الطلبات القديمة ما بتتأثر. إذا ممكن
        ترجعي تبيعيه، شيلي «ظاهر بالمتجر» بدل الحذف.
      </p>
      <button
        type="button"
        disabled={isSaving}
        onClick={() => {
          if (confirmDelete(name)) save(() => deleteProduct(id, true));
        }}
        className="mt-4 min-h-11 rounded-md border border-action px-6 font-medium text-action transition-colors hover:bg-action hover:text-white disabled:opacity-60"
      >
        {isSaving ? "عم نحذف..." : "احذفي المنتج"}
      </button>
      {message && (
        <p role="alert" className="mt-3 font-medium text-error">
          {message}
        </p>
      )}
    </section>
  );
}

export function confirmDelete(name: string) {
  return window.confirm(`متأكدة بدك تحذفي «${name}»؟ ما رح تقدري ترجعيه.`);
}
