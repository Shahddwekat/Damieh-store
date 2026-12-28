"use client";

import { deleteCoupon, setCouponActive } from "@/app/admin/(panel)/actions";
import { useSave } from "@/components/admin/useSave";

type CouponButtonsProps = {
  id: number;
  code: string;
  isActive: boolean;
};

const button =
  "flex min-h-11 items-center underline-offset-4 hover:text-action hover:underline disabled:opacity-60";

export default function CouponButtons({
  id,
  code,
  isActive,
}: CouponButtonsProps) {
  const { save, isSaving, message } = useSave();

  return (
    <div className="flex flex-wrap items-center gap-x-5">
      <button
        type="button"
        disabled={isSaving}
        onClick={() => save(() => setCouponActive(id, !isActive))}
        className={button}
      >
        {isActive ? "وقّفيه" : "شغّليه"}
      </button>
      <button
        type="button"
        disabled={isSaving}
        onClick={() => {
          if (window.confirm(`متأكدة بدك تحذفي الكوبون ${code}؟`)) {
            save(() => deleteCoupon(id));
          }
        }}
        className={button}
      >
        حذف
      </button>
      {message && (
        <p role="alert" className="text-sm font-medium text-error">
          {message}
        </p>
      )}
    </div>
  );
}
