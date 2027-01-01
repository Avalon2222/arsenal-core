"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Point } from "@/lib/analytics/queries";
import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { adminText } from "../text";

type Unit = "hour" | "day" | "week";
type Metric = "visits" | "pageviews" | "briefs" | "chats";
const METRICS: Metric[] = ["visits", "pageviews", "briefs", "chats"];
const HEIGHT = 250;

const dayOf = (t: string) => new Date(`${t.split("T")[0]}T00:00:00Z`);
const hourOf = (t: string) => Number(t.split("T")[1]!.slice(0, 2));
const clock = (hour: number) => `${String(hour % 24).padStart(2, "0")}.00`;

function tickLabel(t: string, unit: Unit, lang: Lang): string {
  if (unit === "hour") return clock(hourOf(t));
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(dayOf(t));
}

function fullLabel(t: string, unit: Unit, lang: Lang): string {
  const day = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(dayOf(t));
  if (unit === "hour") return `${day}, ${clock(hourOf(t))}–${clock(hourOf(t) + 1)}`;
  if (unit === "week") return `${lang === "id" ? "Minggu mulai" : "Week of"} ${day}`;
  return day;
}

/** Round numbers for the axis: never more than five lines, never half a visitor. */
function scaleFor(top: number): { max: number; ticks: number[] } {
  const rough = Math.max(1, top) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((m) => m >= rough && Number.isInteger(m)) ?? Math.ceil(rough));
  const count = Math.max(1, Math.ceil(top / step));
  return { max: count * step, ticks: Array.from({ length: count + 1 }, (_, index) => index * step) };
}

/**
 * One measure over time as a 2px line, with the period before it as a dashed line behind, so a
 * glance says whether this is a good week. `elapsed` is how many points already lie in the past:
 * the line stops there instead of dropping to zero for hours that have not happened yet.
 * An empty `before` means there is nothing fair to compare with, and then the chart says nothing of it.
 */
export function Traffic({ points, before, elapsed, unit, lang }: { points: Point[]; before: Point[]; elapsed: number; unit: Unit; lang: Lang }) {
  const t = adminText[lang];
  const id = useId();
  const [metric, setMetric] = useState<Metric>("visits");
  const [asTable, setAsTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(720);
  // Drawn at the real width, so the letters on the axis stay the same size on a phone.
  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => entry && setW(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [asTable]);

  const { max, ticks } = useMemo(() => scaleFor(Math.max(0, ...points.map((p) => p[metric]), ...before.map((p) => p[metric]))), [points, before, metric]);
  if (!points.length) return <p className="card-empty">{t.noData}</p>;

  const pad = { top: 12, right: 10, bottom: 26, left: 34 };
  const innerW = w - pad.left - pad.right;
  const innerH = HEIGHT - pad.top - pad.bottom;
  const x = (index: number) => pad.left + (points.length === 1 ? innerW / 2 : (index / (points.length - 1)) * innerW);
  const y = (value: number) => pad.top + innerH - (value / max) * innerH;
  const pathOf = (list: Point[]) => list.map((p, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(p[metric]).toFixed(1)}`).join("");
  const now = points.slice(0, Math.max(1, elapsed));
  const last = now.length - 1;
  const every = Math.max(1, Math.ceil(points.length / Math.max(3, Math.floor(innerW / 92))));
  const old = before.slice(0, points.length);
  const current = hover === null ? null : points[hover];
  // The dashed line runs on to the end of its period; its total counts only as far as the solid one has come.
  const sum = (list: Point[]) => list.reduce((total, p) => total + p[metric], 0);

  const onMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(((left - pad.left) / innerW) * (points.length - 1)))));
  };
  return (
    <figure className="ts">
      <div className="ts-bar">
        <div className="ranges" role="group" aria-label={t.cards.traffic}>
          {METRICS.map((key) => (
            <button key={key} type="button" aria-pressed={key === metric} onClick={() => setMetric(key)}>
              {t.series[key]}
            </button>
          ))}
        </div>
        <button type="button" className="text-btn" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {asTable ? t.table.hide : t.table.show}
        </button>
      </div>
      <p className="ts-legend">
        <span>
          <i className="ts-key" /> {t.series[metric]} <b>{formatNumber(sum(now), lang)}</b>
        </span>
        {old.length ? (
          <span>
            <i className="ts-key is-old" /> {t.previous} <b>{formatNumber(sum(old.slice(0, now.length)), lang)}</b>
          </span>
        ) : null}
      </p>
      {asTable ? (
        <div className="ts-table" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t.table.time}</th>
                <th scope="col">{t.series[metric]}</th>
                {old.length ? <th scope="col">{t.previous}</th> : null}
              </tr>
            </thead>
            <tbody>
              {now.map((p, index) => (
                <tr key={p.t}>
                  <td>{fullLabel(p.t, unit, lang)}</td>
                  <td>{formatNumber(p[metric], lang)}</td>
                  {old.length ? <td>{old[index] ? formatNumber(old[index][metric], lang) : "-"}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ts-plot" ref={box}>
          <svg className="ts-svg" viewBox={`0 0 ${w} ${HEIGHT}`} height={HEIGHT} role="img" aria-labelledby={`${id}-title`} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
            <title id={`${id}-title`}>{`${t.series[metric]}: ${formatNumber(sum(now), lang)}.${old.length ? ` ${t.previous}: ${formatNumber(sum(old.slice(0, now.length)), lang)}.` : ""}`}</title>
            <defs>
              <linearGradient id={`${id}-wash`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--s1)" stopOpacity="0.28" />
                <stop offset="1" stopColor="var(--s1)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={pad.left} x2={w - pad.right} y1={y(tick)} y2={y(tick)} className="ts-grid" />
                <text x={pad.left - 8} y={y(tick)} className="ts-tick" textAnchor="end" dominantBaseline="middle">
                  {formatNumber(tick, lang, true)}
                </text>
              </g>
            ))}
            {points.map((p, index) =>
              index % every === 0 && (index === 0 || x(points.length - 1) - x(index) > 30) ? (
                <text key={p.t} x={x(index)} y={HEIGHT - 6} className="ts-tick" textAnchor={index === 0 ? "start" : "middle"}>
                  {tickLabel(p.t, unit, lang)}
                </text>
              ) : null,
            )}
            <path d={`${pathOf(now)}L${x(last).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`} fill={`url(#${id}-wash)`} />
            {old.length > 1 ? <path d={pathOf(old)} className="ts-old" /> : null}
            <path d={pathOf(now)} className="ts-line" />
            <circle cx={x(last)} cy={y(now[last]![metric])} r="4" className="ts-dot" />
            {current && hover !== null ? (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + innerH} className="ts-cross" />
                {old[hover] ? <circle cx={x(hover)} cy={y(old[hover][metric])} r="4" className="ts-dot is-old" /> : null}
                {hover <= last ? <circle cx={x(hover)} cy={y(current[metric])} r="5" className="ts-dot" /> : null}
              </g>
            ) : null}
          </svg>
          {current && hover !== null ? (
            <div className="ts-tip" style={{ left: `clamp(92px, ${x(hover).toFixed(0)}px, calc(100% - 92px))` }}>
              <b>{fullLabel(current.t, unit, lang)}</b>
              {hover <= last ? (
                <span>
                  <i className="ts-key" /> {t.series[metric]} <strong>{formatNumber(current[metric], lang)}</strong>
                </span>
              ) : null}
              {old[hover] ? (
                <span>
                  <i className="ts-key is-old" /> {unit === "hour" ? t.previous : tickLabel(old[hover].t, unit, lang)} <strong>{formatNumber(old[hover][metric], lang)}</strong>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </figure>
  );
}
