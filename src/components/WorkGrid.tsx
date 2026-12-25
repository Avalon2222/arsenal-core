"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLang } from "./LangProvider";
import { REVEAL_EVENT } from "@/lib/search/land";

type Filter = { slug: string; label: string; count: number };

/**
 * Filter chips over the portfolio. The cards are rendered on the server and passed in
 * with the services they belong to, so filtering only toggles visibility.
 */
export function WorkGrid({
  filters,
  cards,
  wide = false,
}: {
  filters: Filter[];
  cards: { slug: string; services: string[]; node: ReactNode }[];
  /** Two large cards per row instead of three. */
  wide?: boolean;
}) {
  const id = useLang() === "id";
  const [active, setActive] = useState("all");
  const visible = cards.filter((card) => active === "all" || card.services.includes(active));

  // When the search lands on a card that the current filter hides, show every card again.
  useEffect(() => {
    const onReveal = (event: Event) => {
      const id = (event as CustomEvent<{ id: string }>).detail?.id || "";
      if (!id.startsWith("work-")) return;
      const card = cards.find((item) => `work-${item.slug}` === id);
      if (card && active !== "all" && !card.services.includes(active)) setActive("all");
    };
    window.addEventListener(REVEAL_EVENT, onReveal);
    return () => window.removeEventListener(REVEAL_EVENT, onReveal);
  }, [cards, active]);
  return (
    <>
      <div className="filters" role="group" aria-label={id ? "Filter karya berdasarkan layanan" : "Filter work by service"}>
        <button type="button" className="chip" aria-pressed={active === "all"} onClick={() => setActive("all")}>
          {id ? "Semua" : "All"} <small>{cards.length}</small>
        </button>
        {filters.map((filter) => (
          <button key={filter.slug} type="button" className="chip" aria-pressed={active === filter.slug} onClick={() => setActive(filter.slug)}>
            {filter.label} <small>{filter.count}</small>
          </button>
        ))}
      </div>
      <p className="sr" role="status">
        {id ? `${visible.length} proyek ditampilkan` : `${visible.length} ${visible.length === 1 ? "project" : "projects"} shown`}
      </p>
      <div className={wide ? "work-grid two" : "work-grid"}>
        {visible.map((card) => (
          <div key={card.slug} style={{ display: "contents" }}>
            {card.node}
          </div>
        ))}
      </div>
    </>
  );
}
