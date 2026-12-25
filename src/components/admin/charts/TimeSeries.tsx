"use client";

import { useId, useMemo, useState } from "react";
import type { Point } from "@/lib/analytics/queries";
import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

type SeriesKey = "visits" | "pageviews" | "briefs";

const COLORS: Record<SeriesKey, string> = { visits: "var(--s1)", pageviews: "var(--s2)", briefs: "var(--s3)" };

function tickLabel(t: string, unit: "hour" | "day" | "week", lang: Lang): string {
  const [date, time] = t.split("T");
  if (unit === "hour") return `${time!.slice(0, 2)}:00`;
  const d = new Date(`${date}T00:00:00Z`);
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(d);
}

function fullLabel(t: string, unit: "hour" | "day" | "week", lang: Lang): string {
  const [date, time] = t.split("T");
  const d = new Date(`${date}T00:00:00Z`);
  const day = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(d);
  if (unit === "hour") return `${day}, ${time!.slice(0, 2)}:00–${String((Number(time!.slice(0, 2)) + 1) % 24).padStart(2, "0")}:00`;
  if (unit === "week") return `${lang === "id" ? "Minggu mulai" : "Week of"} ${day}`;
  return day;
}

/**
 * Visits and page views over time: two 2px lines on one axis with a soft wash under
 * the first, a crosshair with every value on hover, and the same numbers in a table
 * for screen readers and anyone who prefers to read them.
 */
export function TimeSeries({ points, unit, lang, labels, keys = ["visits", "pageviews"] }: { points: Point[]; unit: "hour" | "day" | "week"; lang: Lang; labels: Record<SeriesKey, string>; keys?: SeriesKey[] }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const w = 720;
  const h = 240;
  const pad = { top: 14, right: 16, bottom: 28, left: 40 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const { max, ticks } = useMemo(() => {
    const top = Math.max(1, ...points.flatMap((p) => keys.map((k) => p[k])));
    const rough = top / 4;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const nice = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((m) => m >= rough) || magnitude;
    const max = Math.ceil(top / nice) * nice;
    const ticks = Array.from({ length: Math.round(max / nice) + 1 }, (_, i) => i * nice);
    return { max, ticks };
  }, [points, keys]);

  if (!points.length) return null;
  const x = (i: number) => pad.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const line = (key: SeriesKey) => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  const area = `${line(keys[0]!)} L${x(points.length - 1).toFixed(1)},${(pad.top + innerH).toFixed(1)} L${x(0).toFixed(1)},${(pad.top + innerH).toFixed(1)} Z`;
  const every = Math.max(1, Math.ceil(points.length / (unit === "hour" ? 6 : 7)));
  const compactNumber = (v: number) => formatNumber(v, lang, true);

  const onMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * w;
    const i = Math.round(((px - pad.left) / innerW) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  };
  const current = hover === null ? null : points[hover]!;

  return (
    <figure className="ts">
      <div className="ts-legend" aria-hidden="true">
        {keys.map((key) => (
          <span key={key}>
            <i style={{ background: COLORS[key] }} /> {labels[key]}
          </span>
        ))}
      </div>
      <svg className="ts-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${id}-title`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <title id={`${id}-title`}>{keys.map((key) => labels[key]).join(", ")}</title>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={w - pad.right} y1={y(tick)} y2={y(tick)} className="ts-grid" />
            <text x={pad.left - 8} y={y(tick)} className="ts-tick" textAnchor="end" dominantBaseline="middle">
              {compactNumber(tick)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % every === 0 || i === points.length - 1 ? (
            <text key={p.t} x={x(i)} y={h - 8} className="ts-tick" textAnchor={i === points.length - 1 ? "end" : i === 0 ? "start" : "middle"}>
              {tickLabel(p.t, unit, lang)}
            </text>
          ) : null,
        )}
        <path d={area} fill={COLORS[keys[0]!]} opacity="0.1" />
        {keys.map((key) => (
          <path key={key} d={line(key)} fill="none" stroke={COLORS[key]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {keys.map((key) => {
          const last = points.length - 1;
          return <circle key={key} cx={x(last)} cy={y(points[last]![key])} r="4" fill={COLORS[key]} stroke="var(--surface)" strokeWidth="2" />;
        })}
        {current && hover !== null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + innerH} className="ts-cross" />
            {keys.map((key) => (
              <circle key={key} cx={x(hover)} cy={y(current[key])} r="5" fill={COLORS[key]} stroke="var(--surface)" strokeWidth="2" />
            ))}
          </g>
        ) : null}
      </svg>
      {current ? (
        <div className="ts-tip" style={{ left: `${(x(hover!) / w) * 100}%` }} role="status">
          <b>{fullLabel(current.t, unit, lang)}</b>
          {keys.map((key) => (
            <span key={key}>
              <i style={{ background: COLORS[key] }} />
              {labels[key]}: <strong>{formatNumber(current[key], lang)}</strong>
            </span>
          ))}
        </div>
      ) : null}
      <details className="ts-table">
        <summary>{lang === "id" ? "Lihat sebagai tabel" : "View as table"}</summary>
        <table>
          <thead>
            <tr>
              <th>{lang === "id" ? "Waktu" : "Time"}</th>
              {keys.map((key) => (
                <th key={key}>{labels[key]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.t}>
                <td>{fullLabel(p.t, unit, lang)}</td>
                {keys.map((key) => (
                  <td key={key}>{formatNumber(p[key], lang)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
