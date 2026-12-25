import type { Entry } from "@/lib/analytics/queries";
import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

const SLOTS = ["var(--s1)", "var(--s2)", "var(--s3)"];

/**
 * One whole split into up to three parts (phone, tablet, desktop): a tall segmented
 * bar with the share printed in each part that is wide enough, and a legend below.
 */
export function Segmented({ entries, lang, names, empty }: { entries: Entry[]; lang: Lang; names?: Record<string, string>; empty: string }) {
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  if (!total) return <p className="card-empty">{empty}</p>;
  const parts = entries.slice(0, 3).map((entry, index) => ({ ...entry, share: Math.round((entry.value / total) * 100), color: SLOTS[index]! }));
  const nameOf = (label: string) => names?.[label] ?? label;
  return (
    <div className="seg">
      <div className="seg-bar" role="img" aria-label={parts.map((part) => `${nameOf(part.label)} ${part.share}%`).join(", ")}>
        {parts.map((part) => (
          <span key={part.label} className="seg-part" style={{ flexGrow: part.value, background: part.color }} title={`${nameOf(part.label)}: ${formatNumber(part.value, lang)} (${part.share}%)`}>
            {part.share >= 12 ? `${part.share}%` : ""}
          </span>
        ))}
      </div>
      <ul className="seg-legend">
        {parts.map((part) => (
          <li key={part.label}>
            <i style={{ background: part.color }} />
            <span>{nameOf(part.label)}</span>
            <b>{formatNumber(part.value, lang)}</b>
            {part.share < 12 ? <small>{part.share}%</small> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
