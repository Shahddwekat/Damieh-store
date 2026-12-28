"use client";

import { Heart } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { popButton } from "@/lib/pop";

type FavoriteButtonProps = {
  slug: string;
  name: string;
  className?: string;
};

export default function FavoriteButton({
  slug,
  name,
  className = "",
}: FavoriteButtonProps) {
  const isFavorite = useFavorites()?.includes(slug) ?? false;

  return (
    <button
      type="button"
      aria-label={`${name} بالمفضلة`}
      aria-pressed={isFavorite}
      onClick={(event) => {
        toggleFavorite(slug);
        popButton(event.currentTarget);
      }}
      className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface transition-colors hover:text-action ${className}`}
    >
      <Heart
        size={21}
        aria-hidden="true"
        className={isFavorite ? "fill-brand text-brand" : ""}
      />
    </button>
  );
}
