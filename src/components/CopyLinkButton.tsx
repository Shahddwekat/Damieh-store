"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

// Copies the address of the open page
export default function CopyLinkButton() {
  const [answer, setAnswer] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!answer) return;
    const timer = setTimeout(() => setAnswer(null), 3000);
    return () => clearTimeout(timer);
  }, [answer]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnswer("copied");
    } catch {
      setAnswer("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium underline underline-offset-4 hover:text-action"
    >
      {answer === "copied" ? <Check size={18} /> : <Copy size={18} />}
      <span aria-live="polite">
        {answer === "copied"
          ? "انتسخ الرابط"
          : answer === "failed"
            ? "انسخيه من فوق الصفحة"
            : "انسخي رابط التتبع"}
      </span>
    </button>
  );
}
