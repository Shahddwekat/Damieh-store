"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileSpreadsheet } from "lucide-react";
import PrintButton from "@/components/admin/PrintButton";
import { inputStyle } from "@/components/FormField";

type ReportControlsProps = {
  month: string;
  months: { value: string; label: string }[];
  hasNames: boolean;
};

export default function ReportControls({
  months,
  ...shown
}: ReportControlsProps) {
  const router = useRouter();
  const [isLoading, startLoading] = useTransition();
  // The new choice shows right away, before its report arrives
  const [{ month, hasNames }, setChoice] = useOptimistic(shown);

  function getSearch(newMonth: string, withNames: boolean) {
    return `?month=${newMonth}${withNames ? "" : "&names=0"}`;
  }

  function show(newMonth: string, withNames: boolean) {
    startLoading(() => {
      setChoice({ month: newMonth, hasNames: withNames });
      router.replace(`/admin/reports${getSearch(newMonth, withNames)}`, {
        scroll: false,
      });
    });
  }

  return (
    <div
      aria-busy={isLoading}
      className={`mt-6 flex flex-wrap items-end gap-x-6 gap-y-4 print:hidden ${isLoading ? "opacity-60" : ""}`}
    >
      <label className="w-full font-medium sm:w-56">
        الشهر
        <select
          value={month}
          onChange={(event) => show(event.target.value, hasNames)}
          className={inputStyle}
        >
          {months.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-12 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={hasNames}
          onChange={(event) => show(month, event.target.checked)}
          className="size-5 accent-action"
        />
        مع أسماء الزباين
      </label>
      <div className="flex flex-wrap gap-3 sm:ms-auto">
        <a
          href={`/admin/reports/excel${getSearch(month, hasNames)}`}
          download
          className="flex min-h-12 items-center gap-2 rounded-md border border-ink px-6 font-medium transition-colors hover:bg-ink hover:text-white"
        >
          <FileSpreadsheet size={20} />
          نزّلي Excel
        </a>
        <PrintButton label="اطبعي أو PDF" />
      </div>
    </div>
  );
}
