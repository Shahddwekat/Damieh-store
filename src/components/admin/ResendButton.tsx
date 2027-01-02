"use client";

import { useEffect, useState } from "react";

// Supabase sends one code a minute at most
export default function ResendButton({ isSending }: { isSending: boolean }) {
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <button
      type="submit"
      disabled={isSending || seconds > 0}
      className="min-h-11 underline underline-offset-4 hover:text-action disabled:no-underline disabled:opacity-60"
    >
      {seconds > 0 ? `كود جديد بعد ${seconds} ثانية` : "ابعتي كود جديد"}
    </button>
  );
}
