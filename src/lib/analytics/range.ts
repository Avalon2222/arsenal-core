/**
 * The time windows the dashboard offers. Days are counted in Jakarta time (UTC+7, no
 * daylight saving), so "today" means today for the founders, whatever the server clock says.
 */
export const RANGES = ["today", "7d", "30d", "90d", "12m"] as const;
export type RangeKey = (typeof RANGES)[number];
export const DEFAULT_RANGE: RangeKey = "30d";
export const TZ_OFFSET_HOURS = 7;

export type Range = {
  key: RangeKey;
  /** Inclusive start, UTC. */
  from: Date;
  /** Exclusive end, UTC. */
  to: Date;
  /** The same length of time just before, for the deltas. */
  prevFrom: Date;
  prevTo: Date;
  /** How the series is bucketed. */
  unit: "hour" | "day" | "week";
  days: number;
};

export function isRangeKey(value: unknown): value is RangeKey {
  return typeof value === "string" && (RANGES as readonly string[]).includes(value);
}

/** Midnight in Jakarta of the day that holds `now`, as a UTC instant. */
export function startOfJakartaDay(now: Date): Date {
  const shifted = new Date(now.getTime() + TZ_OFFSET_HOURS * 3600_000);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - TZ_OFFSET_HOURS * 3600_000);
}

export function rangeFor(key: RangeKey, now = new Date()): Range {
  const today = startOfJakartaDay(now);
  const day = 24 * 3600_000;
  const days = key === "today" ? 1 : key === "7d" ? 7 : key === "30d" ? 30 : key === "90d" ? 90 : 365;
  const from = new Date(today.getTime() - (days - 1) * day);
  const to = new Date(today.getTime() + day);
  const prevFrom = new Date(from.getTime() - days * day);
  return { key, from, to, prevFrom, prevTo: from, unit: key === "today" ? "hour" : key === "12m" ? "week" : "day", days };
}
