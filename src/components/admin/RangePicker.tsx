import Link from "next/link";
import { RANGES } from "@/lib/analytics/range";
import type { Range } from "@/lib/analytics/range";
import type { Lang } from "@/lib/i18n";
import { LinkWait } from "./LinkWait";
import { rangeQuery } from "./range";
import { adminText } from "./text";

/** One row of choices above the charts, the period and who counts; every card on the page follows it. */
export function RangePicker({ range, lang, path, extra, people = true }: { range: Range; lang: Lang; path: string; extra?: Record<string, string | undefined>; people?: boolean }) {
  const t = adminText[lang];
  return (
    <div className="range-row">
      <nav className="ranges" aria-label={lang === "id" ? "Periode" : "Period"}>
        {RANGES.map((key) => (
          <Link key={key} href={`${path}${rangeQuery({ key, real: range.real }, extra)}`} aria-current={key === range.key ? "true" : undefined} scroll={false}>
            {t.ranges[key]}
            <LinkWait />
          </Link>
        ))}
      </nav>
      {people ? (
        <nav className="ranges" aria-label={t.cards.people} title={t.filter.hint}>
          {[true, false].map((real) => (
            <Link key={String(real)} href={`${path}${rangeQuery({ key: range.key, real }, extra)}`} aria-current={real === range.real ? "true" : undefined} scroll={false}>
              {real ? t.filter.real : t.filter.all}
              <LinkWait />
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
