"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import ShopNowButton from "@/components/ShopNowButton";

type HeroProps = {
  images: string[];
  title: string;
  text: string;
};

const secondsPerPhoto = 5;

// The photos fill the screen and take turns. The text stays still on a card, so
// it is clear on any photo, and nothing covers the colors of the photo.
export default function Hero({ images, title, text }: HeroProps) {
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // The first photo loads alone, so the page opens fast
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAll(true);
      // People who turned off motion can still press play
      setIsPlaying(
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Choosing a photo starts its five seconds again
  useEffect(() => {
    if (!isPlaying || images.length < 2) return;
    const timer = setTimeout(
      () => setCurrent((index) => (index + 1) % images.length),
      secondsPerPhoto * 1000,
    );
    return () => clearTimeout(timer);
  }, [isPlaying, current, images.length]);

  // A photo may have been removed while the page was open
  const active = current % images.length;

  return (
    <section className="relative isolate flex min-h-[calc(100svh-5.3rem)] items-end overflow-hidden bg-ink/10 md:items-center">
      {(showAll ? images : images.slice(0, 1)).map((src, index) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          loading="eager"
          fetchPriority={index === 0 ? "high" : "low"}
          sizes="100vw"
          className={`-z-1 object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      <div className="mx-auto w-full max-w-6xl p-4">
        <div className="rounded-lg bg-cream p-6 text-center md:max-w-md md:p-9 md:text-start">
          <h1 className="text-balance text-3xl font-bold leading-snug md:text-5xl md:leading-snug">
            {title}
          </h1>
          <p className="mt-2 leading-7 text-muted md:mt-3 md:text-lg md:leading-8">
            {text}
          </p>
          <ShopNowButton className="mt-4 md:mt-6" />

          {images.length > 1 && (
            <div className="mt-2 flex items-center md:mt-4 justify-center md:-ms-3 md:justify-start">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`صورة ${index + 1} من ${images.length}`}
                  aria-current={index === active}
                  onClick={() => {
                    setShowAll(true);
                    setCurrent(index);
                  }}
                  className="group flex h-11 w-9 cursor-pointer items-center justify-center"
                >
                  <span
                    className={`h-2 rounded-full transition-all ${
                      index === active
                        ? "w-7 bg-brand"
                        : "w-2 bg-ink/50 group-hover:bg-ink"
                    }`}
                  />
                </button>
              ))}
              <button
                type="button"
                aria-label={isPlaying ? "وقّفي تبديل الصور" : "شغّلي تبديل الصور"}
                onClick={() => {
                  setShowAll(true);
                  setIsPlaying(!isPlaying);
                }}
                className="flex size-11 cursor-pointer items-center justify-center hover:text-action"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
