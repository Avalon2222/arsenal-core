import { CURRENCIES } from "../../content/pricing.ts";
import type { Currency } from "../../content/pricing.ts";
import type { Brief } from "./queries.ts";
import { TZ_OFFSET_HOURS } from "./range.ts";

/**
 * The founders' side of a brief: who takes care of it, what it is worth, when to write again
 * and how far the project is. Everything here works on briefs already read and touches no
 * database, so the board, the projects page and the overview can never show three different
 * sums, and the browser can use the same rules.
 */

const DAY_MS = 24 * 3600_000;

export const BRIEF_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type BriefStatus = (typeof BRIEF_STATUSES)[number];

export function isBriefStatus(value: unknown): value is BriefStatus {
  return typeof value === "string" && (BRIEF_STATUSES as readonly string[]).includes(value);
}

/** Where a won project stands, after the steps promised on the site (content/process.ts). */
export const STAGES = ["blueprint", "build", "review", "live"] as const;
export type Stage = (typeof STAGES)[number];

export function isStage(value: unknown): value is Stage {
  return typeof value === "string" && (STAGES as readonly string[]).includes(value);
}

/* ---------- days, Jakarta time ---------- */

export function jakartaDay(now = new Date()): string {
  return new Date(now.getTime() + TZ_OFFSET_HOURS * 3600_000).toISOString().slice(0, 10);
}

/** Whole days from today to a YYYY-MM-DD: 0 is today, -2 was the day before yesterday. */
export function daysUntil(day: string, now = new Date()): number {
  return Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${jakartaDay(now)}T00:00:00Z`)) / DAY_MS);
}

export function isDay(value: unknown): value is string {
  return typeof value === "string" && /^20\d\d-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

/* ---------- money ---------- */

type Worth = Pick<Brief, "value" | "estimate" | "currency">;

/** What a client is worth: the agreed price, or the estimate at the published prices until there is one. */
export function worthOf(brief: Worth): number {
  return brief.value ?? (brief.estimate?.currency === brief.currency ? brief.estimate.once : 0);
}

export type Sum = { currency: Currency; total: number }[];

/** Adds up per currency, rupiah first. Rupiah and dollars are never added together. */
export function sumOf<T>(items: T[], amount: (item: T) => { currency: Currency; total: number }): Sum {
  return [...CURRENCIES]
    .reverse()
    .map((currency) => ({ currency, total: items.map(amount).reduce((total, item) => total + (item.currency === currency ? item.total : 0), 0) }))
    .filter((item) => item.total > 0);
}

export const worthSum = (briefs: Brief[]): Sum => sumOf(briefs, (brief) => ({ currency: brief.currency, total: worthOf(brief) }));
export const unpaidSum = (briefs: Brief[]): Sum => sumOf(briefs, (brief) => ({ currency: brief.currency, total: Math.max(0, worthOf(brief) - brief.paid) }));
export const paidSum = (briefs: Brief[]): Sum => sumOf(briefs, (brief) => ({ currency: brief.currency, total: brief.paid }));

/* ---------- the pipeline ---------- */

export type Pipeline = {
  byStatus: Record<BriefStatus, { count: number; worth: Sum }>;
  /** Not won, not closed. */
  open: number;
  openWorth: Sum;
  /** Of every brief that came to an end, the share that became a deal. Null until one has. */
  winRate: number | null;
  /** Half of the briefs were answered within this many hours. Null until one was. */
  answerHours: number | null;
};

export function pipelineOf(briefs: Brief[]): Pipeline {
  const byStatus = Object.fromEntries(
    BRIEF_STATUSES.map((status) => {
      const list = briefs.filter((brief) => brief.status === status);
      return [status, { count: list.length, worth: worthSum(list) }];
    }),
  ) as Pipeline["byStatus"];
  const open = briefs.filter((brief) => brief.status === "new" || brief.status === "contacted" || brief.status === "quoted");
  const ended = byStatus.won.count + byStatus.lost.count;
  const waits = briefs
    .filter((brief) => brief.origin === "web" && brief.answeredAt)
    .map((brief) => (Date.parse(brief.answeredAt!) - Date.parse(brief.at)) / 3600_000)
    .sort((a, b) => a - b);
  return { byStatus, open: open.length, openWorth: worthSum(open), winRate: ended ? Math.round((byStatus.won.count / ended) * 100) : null, answerHours: waits.length ? waits[Math.floor((waits.length - 1) / 2)]! : null };
}

/* ---------- what needs a founder ---------- */

export type Task = { kind: "overdue" | "today" | "new" | "undelivered" | "due"; brief: Brief; days: number };

const ORDER: Task["kind"][] = ["undelivered", "new", "overdue", "today", "due"];

/** One task per client, the most pressing one. New briefs first: a visitor who just wrote is still thinking about it. */
export function tasksFor(briefs: Brief[], now = new Date()): Task[] {
  const tasks: Task[] = [];
  for (const brief of briefs) {
    if (brief.status === "lost") continue;
    const age = Math.floor((now.getTime() - Date.parse(brief.at)) / DAY_MS);
    const follow = brief.followAt ? daysUntil(brief.followAt, now) : null;
    const due = brief.status === "won" && brief.stage !== "live" && brief.dueAt ? daysUntil(brief.dueAt, now) : null;
    if (brief.status === "new" && (follow === null || follow <= 0)) tasks.push({ kind: brief.delivered === false ? "undelivered" : "new", brief, days: age });
    else if (follow !== null && follow < 0) tasks.push({ kind: "overdue", brief, days: -follow });
    else if (follow === 0) tasks.push({ kind: "today", brief, days: 0 });
    else if (due !== null && due <= 3) tasks.push({ kind: "due", brief, days: due });
  }
  return tasks.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.days - a.days);
}

/* ---------- the month's target ---------- */

export const DEFAULT_TARGET = 5;
export const MAX_TARGET = 21;

/** The deals of this calendar month in Jakarta, oldest first: the order in which the stones were laid. */
export function dealsThisMonth(briefs: Brief[], now = new Date()): Brief[] {
  const month = jakartaDay(now).slice(0, 7);
  return briefs.filter((brief) => brief.status === "won" && brief.wonAt && jakartaDay(new Date(brief.wonAt)).startsWith(month)).sort((a, b) => a.wonAt!.localeCompare(b.wonAt!));
}

/** Days left in this month, today included. */
export function daysLeftInMonth(now = new Date()): number {
  const [year, month, day] = jakartaDay(now).split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month, 0)).getUTCDate() - day + 1;
}
