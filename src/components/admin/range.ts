import { DEFAULT_RANGE, isRangeKey, rangeFor } from "@/lib/analytics/range";
import type { Range } from "@/lib/analytics/range";

/** The range named in ?range=…, or the default. Without ?all=1 only visits that did something count. */
export function rangeFromSearch(params: Record<string, string | string[] | undefined>): Range {
  const value = params.range;
  return rangeFor(isRangeKey(value) ? value : DEFAULT_RANGE, new Date(), params.all !== "1");
}

/** The same choice as a query string, for links to other pages. Defaults are left out. */
export function rangeQuery(range: Pick<Range, "key" | "real">, extra: Record<string, string | undefined> = {}): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(extra)) if (value) query.set(key, value);
  if (range.key !== DEFAULT_RANGE) query.set("range", range.key);
  if (!range.real) query.set("all", "1");
  return query.size ? `?${query}` : "";
}
