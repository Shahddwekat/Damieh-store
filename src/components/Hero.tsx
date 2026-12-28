"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";

type HeroProps = {
  images: string[];
  title: string;
  text: string;
};

const secondsPerPhoto = 5;

// The photos take turns beside the text, and the text stays still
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
    <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-4 pt-8 md:grid-cols-2 md:gap-12 md:pt-12">
      <div className="relative order-last aspect-[6/5] overflow-hidden rounded-lg bg-surface/60">
        {(showAll ? images : images.slice(0, 1)).map((src, index) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            loading="eager"
            fetchPriority={index === 0 ? "high" : "low"}
            sizes="(min-width: 1152px) 552px, (min-width: 768px) 50vw, 100vw"
            className={`object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      <div className="text-center md:text-start">
        <h1 className="text-balance text-4xl font-bold leading-snug md:text-5xl md:leading-snug lg:text-6xl lg:leading-snug">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-muted md:mx-0 md:mt-4">
          {text}
        </p>
        <a
          href="#new"
          className="mt-6 inline-block rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark md:mt-8"
        >
          تسوّقي الآن
        </a>

        {images.length > 1 && (
          <div className="mt-6 flex items-center justify-center md:-ms-3 md:justify-start">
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
    </section>
  );
}
