"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { getImageUrl } from "@/lib/images";

type ProductGalleryProps = {
  images: string[];
  name: string;
};

type ArrowsProps = {
  index: number;
  count: number;
  onChange: (index: number) => void;
};

const arrow =
  "absolute top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 transition-opacity hover:text-action disabled:pointer-events-none disabled:opacity-0";

// The page goes from right to left, so the next photo is on the left
function Arrows({ index, count, onChange }: ArrowsProps) {
  return (
    <>
      <button
        type="button"
        aria-label="الصورة السابقة"
        disabled={index === 0}
        onClick={() => onChange(index - 1)}
        className={`${arrow} right-3`}
      >
        <ChevronRight />
      </button>
      <button
        type="button"
        aria-label="الصورة التالية"
        disabled={index === count - 1}
        onClick={() => onChange(index + 1)}
        className={`${arrow} left-3`}
      >
        <ChevronLeft />
      </button>
    </>
  );
}

// The photos are side by side in a row that scrolls, so a finger can swipe
// them. The arrows and the dots scroll the same row.
export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const hasMany = images.length > 1;

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-surface/60">
        <ProductImage alt={name} sizes="1px" logoClassName="w-36" />
      </div>
    );
  }

  // From right to left, the scroll position counts down from zero
  function show(position: number) {
    if (!row.current) return;
    row.current.scrollTo({ left: -position * row.current.clientWidth });
  }

  function handleScroll() {
    if (!row.current) return;
    const { scrollLeft, clientWidth } = row.current;
    if (clientWidth > 0) {
      setIndex(Math.round(Math.abs(scrollLeft) / clientWidth));
    }
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={row}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-lg bg-surface/60 [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              aria-label={
                hasMany
                  ? `تكبير الصورة ${position + 1} من ${images.length}`
                  : "تكبير الصورة"
              }
              tabIndex={position === index ? 0 : -1}
              onClick={() => dialog.current?.showModal()}
              className="relative aspect-square w-full shrink-0 cursor-zoom-in snap-center snap-always"
            >
              <ProductImage
                path={image}
                alt={name}
                sizes="(min-width: 768px) 50vw, 100vw"
                logoClassName="w-36"
                // The next photo is ready before anyone asks for it
                priority={Math.abs(position - index) <= 1}
              />
            </button>
          ))}
        </div>
        {hasMany && (
          <Arrows index={index} count={images.length} onChange={show} />
        )}
      </div>

      {hasMany && (
        <div className="mt-1 flex flex-wrap justify-center">
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              aria-label={`صورة ${position + 1} من ${images.length}`}
              aria-current={position === index}
              onClick={() => show(position)}
              className="group flex h-11 w-7 cursor-pointer items-center justify-center"
            >
              <span
                className={`size-2 rounded-full transition-colors ${
                  position === index
                    ? "bg-brand"
                    : "bg-ink/30 group-hover:bg-ink"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      {/* The big photo closes with the button, Esc, or a click on the photo */}
      <dialog
        ref={dialog}
        aria-label={name}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-cream/95 text-ink"
      >
        <Image
          src={getImageUrl(images[index] ?? images[0])}
          alt={name}
          fill
          sizes="100vw"
          onClick={() => dialog.current?.close()}
          className="cursor-zoom-out object-contain p-4"
        />
        {hasMany && (
          <Arrows index={index} count={images.length} onChange={show} />
        )}
        <button
          type="button"
          aria-label="إغلاق"
          onClick={() => dialog.current?.close()}
          className="absolute end-4 top-4 flex size-11 cursor-pointer items-center justify-center rounded-full bg-surface"
        >
          <X />
        </button>
      </dialog>
    </div>
  );
}
