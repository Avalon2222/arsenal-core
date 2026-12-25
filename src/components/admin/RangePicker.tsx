import Link from "next/link";
import { RANGES } from "@/lib/analytics/range";
import type { RangeKey } from "@/lib/analytics/range";
import type { Lang } from "@/lib/i18n";
import { adminText } from "./text";

/** One row of time ranges above the charts; every card on the page follows it. */
export function RangePicker({ current, lang, path }: { current: RangeKey; lang: Lang; path: string }) {
  const t = adminText[lang];
  return (
    <nav className="ranges" aria-label={lang === "id" ? "Periode" : "Period"}>
      {RANGES.map((key) => (
        <Link key={key} href={`${path}?range=${key}`} aria-current={key === current ? "true" : undefined} scroll={false}>
          {t.ranges[key]}
        </Link>
      ))}
    </nav>
  );
}
