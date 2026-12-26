"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/**
 * Fades sections in as they scroll into view. Elements opt in with className="reveal";
 * discounts (.deal and .deal-mini) use the same signal to draw their stroke and seal.
 * The "js" class is set by an inline script in the layout, so without JavaScript
 * everything is simply visible.
 */
export function Reveal() {
  const pathname = usePathname();

  // If the browser edits the page before React hydrates (Safari on iPhone turns numbers and dates into
  // links), React renders the document again and drops the class, so it is put back here.
  useLayoutEffect(() => {
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(":is(.reveal, .deal, .deal-mini):not(.in)"));
    if (!("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
