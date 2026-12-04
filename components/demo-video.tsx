"use client";

import { useEffect, useRef } from "react";

interface Props {
  src: string;
  poster: string;
  label: string;
  className?: string;
}

/**
 * Muted, looping, inline demo video that only downloads when it's near the viewport
 * (poster first, ~400 KB MP4 after). With "reduce motion" on, it stays paused on the poster
 * and shows controls instead of autoplaying.
 */
export function DemoVideo({ src, poster, label, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => {
      if (el.getAttribute("src")) return;
      el.src = src;
      if (reduced) {
        el.controls = true;
        return;
      }
      el.muted = true; // iOS needs the property set, not just the attribute, before play()
      el.play().catch(() => {});
    };
    if (!("IntersectionObserver" in window)) return start();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      disablePictureInPicture
    />
  );
}
