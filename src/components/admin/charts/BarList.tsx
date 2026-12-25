import type { ReactNode } from "react";
import type { Entry } from "@/lib/analytics/queries";
import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/**
 * A ranked list: a name, a thin bar for its share of the top value, and the number.
 * One series, so one color; the bar is read against the number beside it.
 */
export function BarList({
  entries,
  lang,
  unit,
  empty,
  label = (entry) => entry.label,
  extra,
  max,
}: {
  entries: Entry[];
  lang: Lang;
  unit: string;
  empty: string;
  label?: (entry: Entry) => ReactNode;
  /** A second, muted figure after the main one, such as page views beside visits. */
  extra?: (entry: Entry) => ReactNode;
  max?: number;
}) {
  if (!entries.length) return <p className="card-empty">{empty}</p>;
  const top = max ?? Math.max(1, ...entries.map((entry) => entry.value));
  return (
    <ol className="bars">
      {entries.map((entry, index) => (
        <li key={`${entry.label}-${index}`}>
          <span className="bar-name">{label(entry)}</span>
          <span className="bar-track" aria-hidden="true">
            <span className="bar-fill" style={{ width: `${Math.max(2, (entry.value / top) * 100)}%` }} />
          </span>
          <span className="bar-value">
            <b>{formatNumber(entry.value, lang)}</b> <small>{unit}</small>
            {extra ? <small className="bar-extra">{extra(entry)}</small> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
