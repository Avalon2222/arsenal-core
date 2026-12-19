"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useLang } from "./LangProvider";

/** Tabs over the per-service package cards. Panels are rendered on the server. */
export function PricingTabs({ tabs }: { tabs: { slug: string; label: string; panel: ReactNode }[] }) {
  const lang = useLang();
  const [active, setActive] = useState(tabs[0]!.slug);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = tabs.findIndex((tab) => tab.slug === active);
    const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]!;
    setActive(next.slug);
    document.getElementById(`tab-${next.slug}`)?.focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label={lang === "id" ? "Layanan" : "Service"} onKeyDown={onKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            role="tab"
            id={`tab-${tab.slug}`}
            className="chip"
            aria-selected={active === tab.slug}
            aria-controls={`panel-${tab.slug}`}
            tabIndex={active === tab.slug ? 0 : -1}
            onClick={() => setActive(tab.slug)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div key={tab.slug} role="tabpanel" id={`panel-${tab.slug}`} aria-labelledby={`tab-${tab.slug}`} hidden={active !== tab.slug} tabIndex={0}>
          {tab.panel}
        </div>
      ))}
    </>
  );
}
