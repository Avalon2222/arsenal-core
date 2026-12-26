"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrive, expectLanding, landAt } from "@/lib/landing";

/**
 * Makes every link to a section of the current page scroll there, every time.
 *
 * Without this, a second click on "Work" does nothing when the address already ends in
 * #work (for example after scrolling back up by hand), because the URL does not change.
 * A link to the page itself (the logo) scrolls back to the top. Links to other pages are
 * left to Next.js.
 *
 * It also looks after a section that a page is opened on, from an address or a link elsewhere.
 */
export function InPageLinks() {
  const pathname = usePathname();
  useEffect(() => arrive(), [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      const here = window.location;
      if (url.origin !== here.origin) return;
      const id = decodeURIComponent(url.hash.slice(1));
      if (url.pathname !== here.pathname || url.search !== here.search) {
        expectLanding(id);
        return;
      }

      const target = id ? document.getElementById(id) : null;
      if (id && !target) return;

      event.preventDefault();
      landAt(target ?? document.body, { smooth: true });

      // Keyboard users (Enter on a link, including "Skip to content") continue from the section they jumped to.
      if (target && event.detail === 0) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }

      const next = id ? `#${id}` : `${url.pathname}${url.search}`;
      if (`${here.pathname}${here.search}${here.hash}` !== `${url.pathname}${url.search}${id ? `#${id}` : ""}`) {
        window.history.pushState(window.history.state, "", next);
      }
    };
    // Capture phase, so this runs before Next.js handles the same click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
