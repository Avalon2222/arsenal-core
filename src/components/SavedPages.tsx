"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { KEEP_EVENT, settings } from "@/lib/keep";
import { renewLang } from "@/lib/langPref";

/** The page has the connection to itself first. */
const REST_MS = 3000;

/** Everything this page loaded that is worth a copy, see `kindOf` in public/sw.js. */
function loaded(): string[] {
  return performance.getEntriesByType("resource").map((entry) => entry.name).filter((name) => name.startsWith(`${window.location.origin}/_next/`));
}

/**
 * Starts the script that keeps opened pages on the device (public/sw.js) and tells it what was opened.
 * Not on a development server, where a kept copy would hide the latest change, and not for someone who
 * saves data or switched it off in the cookie settings.
 */
export function SavedPages() {
  const pathname = usePathname();

  useEffect(() => renewLang(), []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving) return;
    let alive = true;
    const start = async () => {
      if (!alive || !settings().pages) return;
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
        const { active } = await navigator.serviceWorker.ready;
        if (alive && settings().pages) active?.postMessage({ type: "opened", page: window.location.pathname, files: loaded() });
      } catch {
        /* private mode or storage blocked: the site works without it */
      }
    };
    let timer = 0;
    const rest = () => {
      timer = window.setTimeout(start, REST_MS);
    };
    if (document.readyState === "complete") rest();
    else window.addEventListener("load", rest, { once: true });
    window.addEventListener(KEEP_EVENT, start);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener("load", rest);
      window.removeEventListener(KEEP_EVENT, start);
    };
  }, [pathname]);

  return null;
}
