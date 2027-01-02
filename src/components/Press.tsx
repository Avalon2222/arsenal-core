"use client";

import { useEffect } from "react";

/** A finger that stays this long means a press and not the start of a scroll, in milliseconds. */
const AFTER = 60;
/** A quick tap still shows for this long. */
const HOLD = 160;

/**
 * Marks what a finger is on with `data-pressed`, which touch.css treats like `:active`. Phones set
 * `:active` late or not at all on a quick tap, and would light up a button that is only scrolled past.
 * A mouse and the keyboard keep using `:active`.
 */
export function Press() {
  useEffect(() => {
    let on: HTMLElement | null = null;
    let since = 0;
    let timer = 0;
    const show = () => {
      if (!on) return;
      since = performance.now();
      on.dataset.pressed = "";
    };
    const drop = (wait: number) => {
      const element = on;
      window.clearTimeout(timer);
      on = null;
      since = 0;
      if (!element) return;
      if (wait > 0) window.setTimeout(() => element !== on && delete element.dataset.pressed, wait);
      else delete element.dataset.pressed;
    };
    const onDown = (event: PointerEvent) => {
      drop(0);
      if (event.pointerType === "mouse" || !event.isPrimary || !(event.target instanceof Element)) return;
      on = event.target.closest<HTMLElement>("a, button, label");
      if (on) timer = window.setTimeout(show, AFTER);
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !on) return;
      if (!since) show();
      drop(HOLD - (performance.now() - since));
    };
    const onCancel = () => drop(0);
    const listen = { passive: true, capture: true };
    document.addEventListener("pointerdown", onDown, listen);
    document.addEventListener("pointerup", onUp, listen);
    document.addEventListener("pointercancel", onCancel, listen);
    return () => {
      drop(0);
      document.removeEventListener("pointerdown", onDown, listen);
      document.removeEventListener("pointerup", onUp, listen);
      document.removeEventListener("pointercancel", onCancel, listen);
    };
  }, []);
  return null;
}
