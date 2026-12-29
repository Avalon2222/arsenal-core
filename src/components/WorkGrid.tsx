"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { PROJECT_COUNT } from "@/content/count";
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
  /** `pick` marks the cards shown before "show all"; without any, every card is shown from the start. */
  cards: { slug: string; services: string[]; pick?: boolean; node: ReactNode }[];
  /** Two large cards per row instead of three. */
  wide?: boolean;
}) {
  const id = useLang() === "id";
  const [active, setActive] = useState("all");
  const [all, setAll] = useState(!cards.some((card) => card.pick));
  // A long page of cards is hard to get through on a phone: the unfiltered list opens with the picks only.
  const shown = (card: (typeof cards)[number]) => (active === "all" ? all || Boolean(card.pick) : card.services.includes(active));
  const visible = cards.filter(shown);

  // A link straight to a card (/work#work-takar) opens the full list when that card is not a pick.
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target && cards.some((card) => `work-${card.slug}` === target && !card.pick)) setAll(true);
  }, [cards]);

  // When the search lands on a card that the current filter hides, show every card again.
  useEffect(() => {
    const onReveal = (event: Event) => {
      const id = (event as CustomEvent<{ id: string }>).detail?.id || "";
      if (!id.startsWith("work-")) return;
      const card = cards.find((item) => `work-${item.slug}` === id);
      if (!card) return;
      if (active !== "all" && !card.services.includes(active)) setActive("all");
      if (!card.pick) setAll(true);
    };
    window.addEventListener(REVEAL_EVENT, onReveal);
    return () => window.removeEventListener(REVEAL_EVENT, onReveal);
  }, [cards, active]);
  return (
    <>
      <div className="filters" role="group" aria-label={id ? "Filter karya berdasarkan layanan" : "Filter work by service"}>
        <button type="button" className="chip" aria-pressed={active === "all"} onClick={() => setActive("all")}>
          {id ? "Semua" : "All"} <small>{PROJECT_COUNT}</small>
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
        {/* Every card stays in the page, for search engines and for links to a card; the rest is only kept out of sight. */}
        {cards.map((card) => (
          <div key={card.slug} style={{ display: shown(card) ? "contents" : "none" }}>
            {card.node}
          </div>
        ))}
      </div>
      {active === "all" && !all ? (
        <div className="work-more">
          <button type="button" className="btn" onClick={() => setAll(true)}>
            {id ? `Tampilkan semua ${PROJECT_COUNT} proyek` : `Show all ${PROJECT_COUNT} projects`}
          </button>
          <p>{id ? `${visible.length} dari ${PROJECT_COUNT} proyek ditampilkan. Pilih layanan di atas untuk menyaring.` : `${visible.length} of ${PROJECT_COUNT} projects shown. Pick a service above to filter.`}</p>
        </div>
      ) : null}
    </>
  );
}
