"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { getImageUrl } from "@/lib/images";

type ProductGalleryProps = {
  images: string[];
  name: string;
};

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = images[index] ?? images[0];

  const frame =
    "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-surface/60";

  if (!path) {
    return (
      <div className={frame}>
        <ProductImage alt={name} sizes="1px" logoClassName="w-36" />
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-label="تكبير الصورة"
        onClick={() => dialog.current?.showModal()}
        className={`${frame} cursor-zoom-in`}
      >
        <ProductImage
          path={path}
          alt={name}
          sizes="(min-width: 768px) 50vw, 100vw"
          logoClassName="w-36"
          priority
        />
      </button>

      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              aria-label={`صورة ${position + 1}`}
              aria-pressed={image === path}
              onClick={() => setIndex(position)}
              className="relative size-18 overflow-hidden rounded-md border-2 border-transparent aria-pressed:border-ink"
            >
              <ProductImage path={image} alt="" sizes="72px" logoClassName="w-10" />
            </button>
          ))}
        </div>
      )}

      {/* The big photo closes with the button, Esc, or a click anywhere */}
      <dialog
        ref={dialog}
        aria-label={name}
        onClick={() => dialog.current?.close()}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-cream/95"
      >
        <Image
          src={getImageUrl(path)}
          alt={name}
          fill
          sizes="100vw"
          className="cursor-zoom-out object-contain p-4"
        />
        <button
          type="button"
          aria-label="إغلاق"
          className="absolute end-4 top-4 flex size-11 items-center justify-center rounded-md bg-surface"
        >
          <X />
        </button>
      </dialog>
    </div>
  );
}
