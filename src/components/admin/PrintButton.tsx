"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex min-h-12 items-center gap-2 rounded-md bg-action px-8 font-medium text-white transition-colors hover:bg-action-dark"
    >
      <Printer size={20} />
      اطبعي
    </button>
  );
}
