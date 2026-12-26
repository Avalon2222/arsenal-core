"use client";

import { useEffect, useRef } from "react";
import { formatMoney } from "@/content/pricing";
import type { Currency } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";

const DELAY = 350;
const DURATION = 800;

/** A price that counts down from the regular figure the first time it is seen. The page itself always holds the final price. */
export function RollPrice({ from, to, currency, lang }: { from: number; to: number; currency: Currency; lang: Lang }) {
  const ref = useRef<HTMLSpanElement>(null);
  // It counts once. Switching the currency afterwards simply shows the other figure.
  const played = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // The count writes into the element itself, so the figure for this currency is put back here, after React has rendered.
    element.textContent = formatMoney(to, currency, lang);
    if (played.current || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        played.current = true;
        const start = performance.now() + DELAY;
        const step = (now: number) => {
          const progress = Math.min(1, Math.max(0, (now - start) / DURATION));
          // Until the count starts, the price to pay stays in place: the regular figure is never left standing as the price.
          if (progress > 0) {
            const eased = 1 - Math.pow(1 - progress, 5);
            element.textContent = formatMoney(progress === 1 ? to : Math.round(from + (to - from) * eased), currency, lang);
          }
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [from, to, currency, lang]);

  return (
    <>
      <span className="sr">{formatMoney(to, currency, lang)}</span>
      <span ref={ref} aria-hidden="true">
        {formatMoney(to, currency, lang)}
      </span>
    </>
  );
}
