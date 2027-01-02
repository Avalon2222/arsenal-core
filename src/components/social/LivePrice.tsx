"use client";

import { useEffect, useRef } from "react";
import { formatMoney } from "@/content/pricing";
import type { Currency } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";

const DURATION = 480;

/**
 * A price that slides from its previous figure to the new one when a choice changes, so the
 * number feels attached to the slider. The page always holds the real figure; the motion only plays on top.
 */
export function LivePrice({ value, currency, lang }: { value: number; currency: Currency; lang: Lang }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const from = shown.current;
    shown.current = value;
    if (from === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = formatMoney(value, currency, lang);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = formatMoney(progress === 1 ? value : Math.round(from + (value - from) * eased), currency, lang);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, currency, lang]);

  return (
    <>
      <span className="sr">{formatMoney(value, currency, lang)}</span>
      <span ref={ref} aria-hidden="true">
        {formatMoney(value, currency, lang)}
      </span>
    </>
  );
}
