"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, Star, X } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { imageBucket } from "@/lib/images";
import { createUploadClient } from "@/lib/supabase-browser";

type ImageUploaderProps = {
  images: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  onBusyChange: (isBusy: boolean) => void;
  maxImages?: number;
};

const maxSize = 2000;

// Makes a big phone photo small enough for the web, and always a JPEG
async function shrinkPhoto(file: File): Promise<Blob> {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  // JPEG has no transparency, so see-through parts become white
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Empty photo"))),
      "image/jpeg",
      0.85,
    );
  });
}

export default function ImageUploader({
  images,
  onChange,
  onBusyChange,
  maxImages = 8,
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = Array.from(input.files ?? []);
    input.value = "";
    if (chosen.length === 0) return;

    const files = chosen.slice(0, maxImages - images.length);
    setError(
      files.length < chosen.length ? `بنقدر نحط ${maxImages} صور كحد أقصى.` : "",
    );
    setIsUploading(true);
    onBusyChange(true);

    const storage = createUploadClient().storage.from(imageBucket);

    for (const file of files) {
      let photo: Blob;
      try {
        photo = await shrinkPhoto(file);
      } catch {
        setError(`ما قدرنا نفتح "${file.name}". جربي صورة JPG أو PNG.`);
        continue;
      }

      const path = `${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await storage.upload(path, photo, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
      });

      if (uploadError) {
        console.error("Upload failed:", uploadError);
        setError("ما انرفعت الصورة. تأكدي من الإنترنت وجربي كمان مرة.");
        continue;
      }
      onChange((current) => [...current, path]);
    }

    setIsUploading(false);
    onBusyChange(false);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((path, index) => (
          <div key={path} className="w-28">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-md border border-ink/10">
              <ProductImage
                path={path}
                alt={`صورة ${index + 1}`}
                sizes="112px"
                logoClassName="w-12"
              />
              <button
                type="button"
                aria-label={`حذف صورة ${index + 1}`}
                onClick={() =>
                  onChange((current) => current.filter((item) => item !== path))
                }
                className="absolute end-1 top-1 flex size-8 items-center justify-center rounded-md bg-surface/90 hover:text-action"
              >
                <X size={16} />
              </button>
            </div>
            {index === 0 ? (
              <p className="flex min-h-11 items-center justify-center text-sm font-bold">
                الرئيسية
              </p>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onChange((current) => [
                    path,
                    ...current.filter((item) => item !== path),
                  ])
                }
                className="flex min-h-11 w-full items-center justify-center gap-1 text-sm text-muted hover:text-action"
              >
                <Star size={14} />
                خليها رئيسية
              </button>
            )}
          </div>
        ))}

        {images.length < maxImages && (
          <label className="flex size-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-ink/40 text-sm transition-colors focus-within:outline-2 hover:border-action hover:text-action">
            <ImagePlus size={24} />
            {isUploading ? "عم نرفع..." : "ضيفي صور"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={handleFiles}
              className="sr-only"
            />
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
