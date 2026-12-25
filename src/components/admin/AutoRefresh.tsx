"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** How often an open dashboard asks the server for fresh numbers, in milliseconds. */
export const REFRESH_EVERY = 30_000;
const MIN_GAP = 8_000;

/**
 * Keeps the dashboard current for every admin at once: what one founder changes shows
 * up on the other's screen within half a minute, without a reload. Only the data is
 * fetched again; open panels, scroll position and half-written notes stay as they are.
 * A hidden tab asks for nothing, so an idle dashboard costs the database nothing.
 */
export function AutoRefresh({ every = REFRESH_EVERY }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < MIN_GAP) return;
      last = Date.now();
      router.refresh();
    };
    const timer = setInterval(refresh, every);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [router, every]);
  return null;
}
