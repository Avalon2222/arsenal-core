"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useLang } from "./LangProvider";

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
