"use client";

import { eraseOldCustomers } from "@/app/admin/(panel)/actions";
import { useSave } from "@/components/admin/useSave";

export default function EraseCustomers({ count }: { count: number }) {
  const { save, isSaving, message } = useSave();

  function erase() {
    const isSure = window.confirm(
      `متأكدة؟ رح تنمسح أسماء وأرقام وعناوين زباين ${count} طلب، وما رح تقدري ترجعيهم.`,
    );
    if (isSure) save(eraseOldCustomers);
  }

  return (
    <>
      <button
        type="button"
        disabled={isSaving}
        onClick={erase}
        className="mt-4 min-h-11 rounded-md border border-action px-6 font-medium text-action transition-colors hover:bg-action hover:text-white disabled:opacity-60"
      >
        {isSaving ? "عم نمسح..." : "امسحي بيانات الزباين القديمة"}
      </button>
      {message && (
        <p role="alert" className="mt-3 font-medium text-error">
          {message}
        </p>
      )}
    </>
  );
}
