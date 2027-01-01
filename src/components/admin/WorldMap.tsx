"use client";

import { useMemo, useState } from "react";
import type { Region } from "@/lib/analytics/people";
import { countryName, flagOf, formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import world from "./map/world.json";
import { adminText } from "./text";

type Country = { d: string; p: [number, number]; s?: number };
const COUNTRIES = world.negara as unknown as Record<string, Country>;
const STEP = world.g;

/** A country as round dots: each pair of base-36 numbers is a column and a row of the grid, and a line of no length with round ends is a dot. */
function dots(data: string): string {
  let path = "";
  for (let index = 0; index < data.length; index += 4) {
    const column = parseInt(data.slice(index, index + 2), 36);
    const row = parseInt(data.slice(index + 2, index + 4), 36);
    path += `M${(column * STEP + (row % 2 ? STEP / 2 : 0)).toFixed(1)} ${(row * STEP * 0.87).toFixed(1)}h0`;
  }
  return path;
}
const SHAPES = Object.entries(COUNTRIES).map(([code, country]) => ({ code, path: dots(country.d), at: country.p, small: Boolean(country.s) }));

/** Where the visitors are. One hue, brighter for more visits; the list beside it holds the exact numbers. */
export function WorldMap({ regions, live, lang }: { regions: Region[]; live: string[]; lang: Lang }) {
  const t = adminText[lang];
  const [over, setOver] = useState<string | null>(null);
  const visits = useMemo(() => new Map(regions.map((region) => [region.country, region.visits])), [regions]);
  const top = Math.max(1, ...visits.values());
  // The root softens the gap between the home country and the rest, which would all look the same otherwise.
  const strength = (code: string) => (visits.has(code) ? 0.42 + Math.sqrt(visits.get(code)! / top) * 0.58 : 0);
  const shown = over ? SHAPES.find((shape) => shape.code === over) : undefined;
  return (
    <div className="map" onPointerLeave={() => setOver(null)}>
      <svg viewBox={`0 0 ${world.l} ${world.t}`} role="img" aria-label={`${t.cards.map}: ${regions.slice(0, 5).map((region) => `${countryName(region.country, lang)} ${region.visits}`).join(", ")}`}>
        {SHAPES.map(({ code, path, small }) => {
          const on = visits.has(code);
          // The smallest countries would be one dot in the sea: drawn only when someone is there.
          if (small && !on) return null;
          return <path key={code} d={path} className={on ? "is-on" : undefined} style={on ? { opacity: strength(code) } : undefined} onPointerEnter={() => setOver(on ? code : null)} onPointerDown={() => setOver(on ? code : null)} />;
        })}
        {live.map((code) => {
          const at = COUNTRIES[code]?.p;
          return at ? (
            <g key={code} className="map-live" transform={`translate(${at[0]} ${at[1]})`}>
              <circle r="5" />
              <circle r="5" className="map-ring" />
            </g>
          ) : null;
        })}
      </svg>
      {shown ? (
        <p className="map-tip" style={{ left: `clamp(70px, ${(shown.at[0] / world.l) * 100}%, calc(100% - 70px))`, top: `${(shown.at[1] / world.t) * 100}%` }}>
          {flagOf(shown.code)} {countryName(shown.code, lang)} <b>{formatNumber(visits.get(shown.code) ?? 0, lang)}</b> {t.columns.visits}
        </p>
      ) : null}
    </div>
  );
}
