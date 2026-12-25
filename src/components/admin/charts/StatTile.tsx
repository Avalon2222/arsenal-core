import { deltaPercent } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/**
 * One number with its change against the period before and a small sparkline.
 * `upIsGood` decides whether a rise is drawn as good (green) or as a warning.
 */
export function StatTile({
  label,
  value,
  before,
  display,
  trend,
  lang,
  vs,
  upIsGood = true,
  lead = false,
}: {
  label: string;
  value: number;
  before: number;
  display: string;
  trend?: number[];
  lang: Lang;
  vs: string;
  upIsGood?: boolean;
  lead?: boolean;
}) {
  const delta = deltaPercent(value, before);
  const direction = delta === null ? "new" : delta > 0 ? "up" : delta < 0 ? "down" : "flat";
  const tone = direction === "flat" || direction === "new" ? "flat" : (direction === "up") === upIsGood ? "good" : "bad";
  const sign = delta === null ? "" : delta > 0 ? "+" : "";
  const deltaText = delta === null ? (lang === "id" ? "baru" : "new") : `${sign}${new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB").format(delta)}%`;
  return (
    <div className={`tile${lead ? " tile-lead" : ""}`}>
      <p className="tile-label">{label}</p>
      <p className="tile-value">{display}</p>
      <p className={`tile-delta tile-${tone}`} title={vs}>
        <span aria-hidden="true">{direction === "up" ? "▲" : direction === "down" ? "▼" : "•"}</span> {deltaText}
        <span className="tile-vs"> {vs}</span>
      </p>
      {trend && trend.length > 1 ? <Sparkline points={trend} /> : null}
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const w = 120;
  const h = 32;
  const max = Math.max(1, ...points);
  const step = w / (points.length - 1);
  const coords = points.map((value, index) => [index * step, h - 2 - (value / max) * (h - 4)] as const);
  const path = coords.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = coords[coords.length - 1]!;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.55" />
      <circle cx={last[0]} cy={last[1]} r="3" fill="var(--s1)" stroke="var(--surface)" strokeWidth="2" />
    </svg>
  );
}
