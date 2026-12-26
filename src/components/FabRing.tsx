"use client";

import { useEffect, useRef } from "react";

/** The ring reaches this far, in bands of 2 pixels, and fades on the way out. */
const BANDS = 7;
const REACH = BANDS * 2;
const PERIOD_MS = 3000;
/** Part of the period in which the ring grows; the rest is a pause. */
const GROW = 0.6;
const SAMPLES = 24;

/** The CSS curve "ease-out", cubic-bezier(0, 0, 0.58, 1): progress for a moment between 0 and 1. */
function easeOut(time: number): number {
  let [low, high] = [0, 1];
  for (let round = 0; round < 24; round++) {
    const s = (low + high) / 2;
    if (3 * (1 - s) * s * s * 0.58 + s ** 3 < time) low = s;
    else high = s;
  }
  const s = (low + high) / 2;
  return 3 * (1 - s) * s * s + s ** 3;
}

/** How visible one band is over the period: from the moment the growing edge reaches it, it fades with the rest. */
function band(index: number): Keyframe[] {
  const frames: Keyframe[] = Array.from({ length: SAMPLES + 1 }, (_, sample) => {
    const progress = easeOut(sample / SAMPLES);
    const reached = Math.min(1, Math.max(0, (progress * REACH - index * 2) / 2));
    return { offset: (sample / SAMPLES) * GROW, opacity: Number((0.5 * (1 - progress) * reached).toFixed(4)) };
  });
  return [...frames, { offset: 1, opacity: 0 }];
}

/**
 * The gold ring that runs out from the assistant button. A growing shadow would have to be drawn again in
 * every frame for as long as the page is open; bands that only fade are played by the graphics chip.
 */
export function FabRing() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Animation[] = [];
    const play = () => {
      for (const animation of animations) animation.cancel();
      animations = still.matches ? [] : [...(ref.current?.children ?? [])].map((element, index) => element.animate(band(index), { duration: PERIOD_MS, iterations: Infinity }));
    };
    play();
    still.addEventListener("change", play);
    return () => {
      still.removeEventListener("change", play);
      for (const animation of animations) animation.cancel();
    };
  }, []);
  return (
    <span className="fab-ring" ref={ref} aria-hidden="true">
      {Array.from({ length: BANDS }, (_, index) => (
        <i key={index} style={{ inset: `${-3 - index * 2}px` }} />
      ))}
    </span>
  );
}
