"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { langOfPath } from "@/lib/i18n";
import { beacon, startPage, track } from "@/lib/track";

const SKIP = /^\/(id\/|en\/)?(admin|account|login|register)(\/|$)/;

/**
 * Counts page views and a handful of clicks for the founders' dashboard, with no cookie
 * and nothing stored in the browser. One beacon when a page opens, one when it is left
 * (time on page and how far it was scrolled), and one for each click that matters:
 * a demo opened, a contact button pressed, the language switched, a link to another site.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || SKIP.test(pathname)) return;
    const id = startPage();
    const started = performance.now();
    let scroll = 0;
    let sent = false;

    beacon({
      type: "view",
      id,
      path: pathname,
      lang: langOfPath(pathname),
      referrer: document.referrer,
      width: window.innerWidth,
      search: window.location.search,
    });

    // The height of the page is read now and then, never inside a scroll: asking for it there makes the
    // browser lay the page out again in the middle of every frame.
    let height = 0;
    const size = () => {
      height = document.documentElement.scrollHeight - window.innerHeight;
    };
    size();
    const sizer = window.setInterval(size, 2000);
    window.addEventListener("resize", size);
    const onScroll = () => {
      const depth = height > 0 ? Math.round(((window.scrollY + 0.5) / height) * 100) : 100;
      if (depth > scroll) scroll = Math.min(100, depth);
    };
    const leave = () => {
      if (sent) return;
      sent = true;
      beacon({ type: "leave", id, path: pathname, duration: Math.round((performance.now() - started) / 1000), scroll });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
      else sent = false;
    };

    // The contact section counts as reached when a third of it has been on screen.
    const contact = document.getElementById("contact");
    const observer =
      contact && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                track("contact_view");
                observer?.disconnect();
              }
            },
            { threshold: 0.3 },
          )
        : null;
    observer?.observe(contact!);

    // Clicks are read from the document, so no component needs to know about statistics.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (link.closest(".lang-switch")) {
        track("lang_switch", link.getAttribute("hreflang") || undefined);
        return;
      }
      if (/^https?:/i.test(href)) {
        let host = "";
        try {
          host = new URL(href).hostname.replace(/^www\./, "");
        } catch {
          return;
        }
        const own = window.location.hostname.replace(/^www\./, "");
        if (host === own) return;
        if (host === "wa.me") {
          track("cta", "whatsapp", { from: pathname });
          return;
        }
        if (host.endsWith(`.${own}`) || host.endsWith(".vercel.app")) track("demo_click", host.split(".")[0], { from: pathname });
        else track("outbound", host, { from: pathname });
        return;
      }
      if (/#contact\b/.test(href) || /#contact$/.test(href) || /(^|\/)brief(\?|$)/.test(href)) {
        const params = new URLSearchParams(href.split("?")[1]?.split("#")[0] || "");
        const pack = params.get("package");
        const service = params.get("service");
        track("cta", pack ? `package:${pack}` : service ? `service:${service}` : (link.textContent || "contact").trim().slice(0, 40), { from: pathname });
        return;
      }
      if (/\/services\/[\w-]+/.test(href)) track("service_click", href.match(/\/services\/([\w-]+)/)?.[1]);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    document.addEventListener("click", onClick, true);
    onScroll();
    return () => {
      leave();
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", size);
      window.clearInterval(sizer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);

  return null;
}
