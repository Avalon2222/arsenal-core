"use client";

import { useState } from "react";
import type { ReactNode } from "react";

type Filter = { slug: string; label: string; count: number };

/**
 * Filter chips over the portfolio. The cards are rendered on the server and passed in
 * with the services they belong to, so filtering only toggles visibility.
 */
export function WorkGrid({ filters, cards }: { filters: Filter[]; cards: { slug: string; services: string[]; node: ReactNode }[] }) {
  const [active, setActive] = useState("all");
  const visible = cards.filter((card) => active === "all" || card.services.includes(active));
  return (
    <>
      <div className="filters" role="group" aria-label="Filter work by service">
        <button type="button" className="chip" aria-pressed={active === "all"} onClick={() => setActive("all")}>
          All <small>{cards.length}</small>
        </button>
        {filters.map((filter) => (
          <button key={filter.slug} type="button" className="chip" aria-pressed={active === filter.slug} onClick={() => setActive(filter.slug)}>
            {filter.label} <small>{filter.count}</small>
          </button>
        ))}
      </div>
      <p className="sr" role="status">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>
      <div className="work-grid">
        {visible.map((card) => (
          <div key={card.slug} style={{ display: "contents" }}>
            {card.node}
          </div>
        ))}
      </div>
    </>
  );
}
