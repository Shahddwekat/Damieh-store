"use client";

import Link from "next/link";
import { deleteProduct, hideProduct } from "@/app/admin/(panel)/actions";
import { confirmDelete } from "@/components/admin/DeleteProductButton";
import { useSave } from "@/components/admin/useSave";

type StaleProductButtonsProps = {
  id: number;
  name: string;
  isOnSale: boolean;
};

const button =
  "flex min-h-11 items-center underline-offset-4 hover:text-action hover:underline disabled:opacity-60";

export default function StaleProductButtons({
  id,
  name,
  isOnSale,
}: StaleProductButtonsProps) {
  const { save, isSaving, message } = useSave();

  return (
    <div>
      <div className="flex flex-wrap gap-x-5">
        <Link
          href={`/admin/products/${id}`}
          className={`${button} font-medium text-action`}
        >
          {isOnSale ? "عدّلي الخصم" : "اعملي خصم"}
        </Link>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => save(() => hideProduct(id))}
          className={button}
        >
          اخفيه
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => {
            if (confirmDelete(name)) save(() => deleteProduct(id));
          }}
          className={button}
        >
          احذفيه
        </button>
      </div>
      {message && (
        <p role="alert" className="text-sm font-medium text-error">
          {message}
        </p>
      )}
    </div>
  );
}
