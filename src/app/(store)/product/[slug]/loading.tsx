// Gray shapes shown while the product page is loading
export default function ProductLoading() {
  return (
    <main
      aria-label="جاري التحميل"
      className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 py-8 md:py-12"
    >
      <div className="mt-11 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="aspect-square rounded-md bg-surface" />
        <div className="space-y-4">
          <div className="h-10 w-2/3 rounded-md bg-ink/10" />
          <div className="h-8 w-1/4 rounded-md bg-ink/10" />
          <div className="h-20 rounded-md bg-ink/10" />
        </div>
      </div>
    </main>
  );
}
