"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { landOn, takeLanding } from "@/lib/search/land";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

export const SEARCH_EVENT = "adfa:search";
/** Asks for the palette without opening it, see `SearchRoot`. */
const WARM_EVENT = "adfa:search-warm";

const TEXT = {
  en: { button: "Search", open: "Search the site" },
  id: { button: "Cari", open: "Cari di situs ini" },
};

/** Opens the search from anywhere on the page. */
export function openSearch() {
  window.dispatchEvent(new Event(SEARCH_EVENT));
}

const warm = () => window.dispatchEvent(new Event(WARM_EVENT));

/** True for ⌘K / Ctrl K, which also closes the search, and for "/" when nothing else has the keyboard. */
export function searchKey(event: KeyboardEvent, open: boolean): boolean {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k") return true;
  if (open || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target as HTMLElement | null;
  return !(target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)));
}

function isMac(): boolean {
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/* ---------- the button in the header ---------- */

export function SearchButton() {
  const t = TEXT[useLang()];
  const [key, setKey] = useState("");
  useEffect(() => {
    // Phones have no keyboard shortcut worth showing.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setKey(isMac() ? "⌘K" : "Ctrl K");
  }, []);
  return (
    <button type="button" className="top-search" aria-label={t.open} onPointerEnter={warm} onFocus={warm} onClick={openSearch}>
      <Icon name="search" />
      <span className="top-search-label">{t.button}</span>
      {key ? <kbd aria-hidden="true">{key}</kbd> : null}
    </button>
  );
}

/* ---------- the palette, fetched after the page ---------- */

type Palette = ComponentType<{ opened: boolean; from: HTMLElement | null }>;

/** How long the page has to itself after it has loaded before the palette is fetched. */
const REST_MS = 2500;

/**
 * The palette knows every page, project and service of the site by heart, in both languages, and that text is
 * heavier than the rest of the site's code. So it does not travel with the page: it follows once the page
 * stands and the browser has nothing to do, or at once when someone reaches for the search.
 */
export function SearchRoot() {
  const pathname = usePathname() || "/";
  const [Loaded, setLoaded] = useState<Palette | null>(null);
  const opened = useRef(false);
  const from = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (Loaded) return;
    let alive = true;
    let fetching = false;
    const load = () => {
      if (fetching) return;
      fetching = true;
      import("./SearchPalette").then(
        (module) => alive && setLoaded(() => module.SearchPalette),
        // Offline for a moment: the next try starts afresh.
        () => (fetching = false),
      );
    };
    const onOpen = () => {
      from.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      opened.current = true;
      load();
    };
    const onKey = (event: KeyboardEvent) => {
      if (!searchKey(event, false)) return;
      event.preventDefault();
      onOpen();
    };
    window.addEventListener(SEARCH_EVENT, onOpen);
    window.addEventListener(WARM_EVENT, load);
    window.addEventListener("keydown", onKey);

    // Someone who saves data gets the palette only when they ask for it.
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let timer = 0;
    const rest = () => {
      timer = window.setTimeout(() => ("requestIdleCallback" in window ? window.requestIdleCallback(load, { timeout: 4000 }) : load()), REST_MS);
    };
    if (!saving) {
      if (document.readyState === "complete") rest();
      else window.addEventListener("load", rest, { once: true });
    }
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener("load", rest);
      window.removeEventListener(SEARCH_EVENT, onOpen);
      window.removeEventListener(WARM_EVENT, load);
      window.removeEventListener("keydown", onKey);
    };
  }, [Loaded]);

  // After a page change started by the search, finish the journey on the new page.
  useEffect(() => {
    const id = takeLanding();
    if (!id) return;
    let tries = 0;
    const attempt = () => {
      if (landOn(id) || tries++ > 25) return;
      window.setTimeout(attempt, 80);
    };
    attempt();
  }, [pathname]);

  return Loaded ? <Loaded opened={opened.current} from={from.current} /> : null;
}
