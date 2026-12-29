"use client";

// Slides down to the new products. A link to "#new" is not enough here: it works
// only once, and it breaks the browser's Back button in Next.js.
export default function ShopNowButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => document.getElementById("new")?.scrollIntoView()}
      className={`cursor-pointer rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark ${className}`}
    >
      تسوّقي الآن
    </button>
  );
}
