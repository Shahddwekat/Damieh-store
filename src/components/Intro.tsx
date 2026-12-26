"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const animation = "/damieh-intro.webp";
// The logo is written in 2.6 seconds, then stays a moment before the page opens
const playTime = 3000;
const fadeTime = 400;
// On a slow connection the page opens without the animation
const longestWait = 2500;

// The logo writes itself over the homepage, once per visit.
// The small script in src/app/layout.tsx decides if it plays.
export default function Intro() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const fadeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const leave = useCallback(() => {
    if (fadeTimer.current) return;
    setIsLeaving(true);
    fadeTimer.current = setTimeout(() => {
      delete document.documentElement.dataset.intro;
    }, fadeTime);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") return;

    // The animation only starts when all of it has arrived
    let playTimer: ReturnType<typeof setTimeout> | undefined;
    const waitTimer = setTimeout(leave, longestWait);
    const image = new Image();
    image.onload = () => {
      clearTimeout(waitTimer);
      setIsPlaying(true);
      playTimer = setTimeout(leave, playTime);
    };
    image.onerror = leave;
    image.src = animation;

    window.addEventListener("keydown", leave);
    return () => {
      image.onload = null;
      image.onerror = null;
      clearTimeout(waitTimer);
      clearTimeout(playTimer);
      window.removeEventListener("keydown", leave);
    };
  }, [leave]);

  return (
    <div
      onClick={leave}
      className={`intro fixed inset-0 z-50 items-center justify-center overflow-hidden bg-cream transition-opacity duration-400 ${
        isLeaving ? "pointer-events-none opacity-0" : ""
      }`}
    >
      {isPlaying && (
        // A plain image: next/image would remove the animation
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={animation}
          alt="ضَمّة"
          className="h-full max-w-none object-cover max-md:w-full md:mask-l-from-80%"
        />
      )}
      <button
        type="button"
        className="absolute inset-x-0 bottom-6 mx-auto min-h-11 w-24 text-sm text-muted hover:text-ink"
      >
        تخطّي
      </button>
    </div>
  );
}
