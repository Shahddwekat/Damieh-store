"use client";

import { useEffect } from "react";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">صار في مشكلة صغيرة</h1>
      <p className="mt-3 text-muted">جربي كمان مرة بعد شوي.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
      >
        جربي مرة ثانية
      </button>
    </main>
  );
}
