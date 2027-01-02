"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";

/**
 * A document on screen, and the same document next to the page for the printer: on paper everything
 * except that copy is hidden (see tools.css), so no menu or footer ends up in the PDF.
 */
export function Sheet({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <>
      <div className="tl-sheet">{children}</div>
      {ready ? createPortal(<div className="tl-print">{children}</div>, document.body) : null}
    </>
  );
}

/** Browsers name a PDF after the page title, so the title is the document number while printing. */
export function PrintButton({ label, name }: { label: string; name: string }) {
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        const title = document.title;
        document.title = name.replace(/[\\/:*?"<>|]+/g, "-").trim() || title;
        const back = () => {
          document.title = title;
        };
        window.addEventListener("afterprint", back, { once: true });
        // Some phones return at once and never report the end.
        window.setTimeout(back, 60_000);
        window.print();
      }}
    >
      <Icon name="print" />
      {label}
    </button>
  );
}

/** Today where the visitor is, as an ISO date. */
export function today(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** "2 Januari 2027". An empty or half-typed date gives nothing. */
export function longDate(date: string, lang: "en" | "id"): string {
  const value = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(value.getTime()) ? "" : new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(value);
}
