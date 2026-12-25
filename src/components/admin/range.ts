import { DEFAULT_RANGE, isRangeKey, rangeFor } from "@/lib/analytics/range";
import type { Range } from "@/lib/analytics/range";

/** The range named in ?range=…, or the default. */
export function rangeFromSearch(params: Record<string, string | string[] | undefined>): Range {
  const value = params.range;
  return rangeFor(isRangeKey(value) ? value : DEFAULT_RANGE);
}
