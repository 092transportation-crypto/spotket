"use client";

import { useEffect, useRef, useState } from "react";
import { CAL_LINK } from "@/lib/site";

type CalFn = ((...args: unknown[]) => void) & { q?: unknown[][]; ns?: Record<string, unknown>; loaded?: boolean };

declare global {
  interface Window {
    Cal?: CalFn;
  }
}

const EMBED_SRC = "https://app.cal.com/embed/embed.js";

/** Cal.com's documented loader: queues calls until embed.js arrives. */
function ensureCal(): CalFn {
  if (window.Cal) return window.Cal;
  const cal = function (...args: unknown[]) {
    (cal.q = cal.q || []).push(args);
  } as CalFn;
  cal.ns = {};
  window.Cal = cal;
  const script = document.createElement("script");
  script.src = EMBED_SRC;
  script.async = true;
  document.head.appendChild(script);
  return cal;
}

let counter = 0;

/**
 * Inline Cal.com booking calendar for the free 10-minute call. Renders nothing until
 * NEXT_PUBLIC_CAL_LINK (e.g. "spotket/10min") is set in Vercel: never a placeholder.
 * The Cal script is only fetched when the calendar scrolls near the viewport.
 */
export function CalEmbed({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [id] = useState(() => `cal-inline-${++counter}`);

  useEffect(() => {
    const el = ref.current;
    if (!CAL_LINK || !el) return;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const cal = ensureCal();
      cal("init", { origin: "https://app.cal.com" });
      cal("inline", { elementOrSelector: `#${id}`, calLink: CAL_LINK, config: { layout: "month_view", theme: "dark" } });
      cal("ui", { theme: "dark", hideEventTypeDetails: false, layout: "month_view" });
    };
    if (!("IntersectionObserver" in window)) return start();
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && (start(), io.disconnect()), {
      rootMargin: "300px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  if (!CAL_LINK) return null;

  return (
    <div className={className}>
      <div id={id} ref={ref} className="min-h-[560px] w-full overflow-auto rounded-2xl" />
      <noscript>
        <a href={`https://cal.com/${CAL_LINK}`} className="text-brand-light underline">
          Book a 10-minute call on Cal.com
        </a>
      </noscript>
      <p className="mt-3 text-center text-xs text-neutral-500">
        Calendar not loading?{" "}
        <a href={`https://cal.com/${CAL_LINK}`} target="_blank" rel="noopener noreferrer" className="text-brand-light hover:text-white">
          Open it on Cal.com
        </a>
        .
      </p>
    </div>
  );
}

/** Section wrapper used on /contact and /pro, so the heading disappears along with the embed when it's not configured. */
export function BookCallSection({ heading = "Book a 10-min call", sub }: { heading?: string; sub?: string }) {
  if (!CAL_LINK) return null;
  return (
    <section id="book" className="mx-auto mt-14 max-w-4xl scroll-mt-24">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Free, no obligation</p>
        <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{heading}</h2>
        {sub && <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-400">{sub}</p>}
      </div>
      <div className="mt-8 rounded-2xl border border-white/10 bg-navy-900/60 p-3 sm:p-5">
        <CalEmbed />
      </div>
    </section>
  );
}
