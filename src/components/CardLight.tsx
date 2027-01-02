"use client";

import { useEffect } from "react";

/**
 * Tells the card under the cursor where the cursor is, for the soft light drawn in touch.css.
 * One listener serves every card, including cards that appear later. A touch screen has no
 * cursor, so nothing is installed there.
 */
export function CardLight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const draw = () => {
      frame = 0;
      const card = last?.target instanceof Element ? last.target.closest<HTMLElement>(".pack, .svc-card") : null;
      if (!card || !last) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--light-x", `${Math.round(last.clientX - box.left)}px`);
      card.style.setProperty("--light-y", `${Math.round(last.clientY - box.top)}px`);
    };
    const onMove = (event: PointerEvent) => {
      last = event;
      frame ||= requestAnimationFrame(draw);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
