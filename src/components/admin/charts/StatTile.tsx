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
  none,
  upIsGood = true,
}: {
  label: string;
  value: number;
  before: number;
  display: string;
  trend?: number[];
  lang: Lang;
  /** What the change is measured against, and what to say when there is nothing to measure against. */
  vs: string;
  none: string;
  upIsGood?: boolean;
}) {
  const delta = deltaPercent(value, before);
  const tone = !delta ? "flat" : delta > 0 === upIsGood ? "good" : "bad";
  const change = delta === null ? "" : `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB").format(Math.abs(delta))}%`;
  return (
    <div className="tile">
      <p className="tile-label">{label}</p>
      <p className="tile-value">{display}</p>
      <p className={`tile-delta tile-${tone}`}>
        {delta === null || (!value && !before) ? (
          <span className="tile-vs">{none}</span>
        ) : (
          <>
            <b>{change}</b> <span className="tile-vs">{vs}</span>
          </>
        )}
      </p>
      {trend && trend.length > 1 && trend.some(Boolean) ? <Sparkline points={trend} /> : null}
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const w = 120;
  const h = 32;
  const max = Math.max(1, ...points);
  const step = (w - 6) / (points.length - 1);
  const coords = points.map((value, index) => [index * step + 1, h - 4 - (value / max) * (h - 8)] as const);
  const path = coords.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const last = coords[coords.length - 1]!;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.6" />
      <circle cx={last[0]} cy={last[1]} r="3" fill="var(--s1)" />
    </svg>
  );
}
