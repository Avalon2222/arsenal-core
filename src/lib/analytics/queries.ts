import { sql } from "../db/index.ts";
import { readQuote, readSelection } from "../../content/pricing.ts";
import type { Quote, Selection } from "../../content/pricing.ts";
import type { Row } from "../db/index.ts";
import { briefCode } from "../brief.ts";
import { readIntake } from "../intake.ts";
import type { Intake } from "../intake.ts";
import type { Range } from "./range.ts";

/**
 * Everything the dashboard reads. Each function takes a Range and returns plain
 * numbers and strings, ready to draw. Times are bucketed in Jakarta time: `at + 7 hours`.
 */

const JKT = `(at + interval '7 hours')`;
const DAY = `${JKT}::date`;
/** One visit = one visitor on one day. */
const VISIT = `(visitor || ':' || ${DAY}::text)`;

const n = (value: unknown) => Number(value ?? 0);
const s = (value: unknown) => (value == null ? "" : String(value));

type Window = { from: Date; to: Date };

export type Totals = {
  visits: number;
  pageviews: number;
  briefs: number;
  chats: number;
  avgDuration: number;
  bounceRate: number;
  pagesPerVisit: number;
};

async function totalsFor({ from, to }: Window): Promise<Totals> {
  const params = [from.toISOString(), to.toISOString()];
  const [views, briefs, chats, bounce] = await Promise.all([
    sql(`select count(*)::int as pageviews, count(distinct ${VISIT})::int as visits, avg(nullif(duration, 0)) as dur from pageviews where at >= $1 and at < $2`, params),
    sql(`select count(*)::int as n from briefs where at >= $1 and at < $2`, params),
    sql(`select count(distinct conversation)::int as n from chat_messages where at >= $1 and at < $2`, params),
    sql(`select count(*)::int as visits, count(*) filter (where views = 1)::int as single from (select ${VISIT} as v, count(*) as views from pageviews where at >= $1 and at < $2 group by 1) t`, params),
  ]);
  const visits = n(views[0]?.visits);
  const pageviews = n(views[0]?.pageviews);
  return {
    visits,
    pageviews,
    briefs: n(briefs[0]?.n),
    chats: n(chats[0]?.n),
    avgDuration: Math.round(n(views[0]?.dur)),
    bounceRate: visits ? Math.round((n(bounce[0]?.single) / visits) * 100) : 0,
    pagesPerVisit: visits ? Math.round((pageviews / visits) * 10) / 10 : 0,
  };
}

export async function totals(range: Range): Promise<{ now: Totals; before: Totals }> {
  const [now, before] = await Promise.all([totalsFor(range), totalsFor({ from: range.prevFrom, to: range.prevTo })]);
  return { now, before };
}

export type Point = { t: string; visits: number; pageviews: number; briefs: number };

/** Visits, page views and briefs per hour, day or week across the range, with empty buckets filled in. */
export async function series(range: Range): Promise<Point[]> {
  const unit = range.unit;
  const step = unit === "hour" ? "1 hour" : unit === "day" ? "1 day" : "1 week";
  const params = [range.from.toISOString(), range.to.toISOString()];
  const bucket = (column: string) => `date_trunc('${unit}', ${column} + interval '7 hours')`;
  const rows = await sql(
    `with buckets as (
       select generate_series(date_trunc('${unit}', $1::timestamptz + interval '7 hours'), $2::timestamptz + interval '7 hours' - interval '1 second', interval '${step}') as b
     ),
     v as (select ${bucket("at")} as b, count(*)::int as pageviews, count(distinct ${VISIT})::int as visits from pageviews where at >= $1 and at < $2 group by 1),
     br as (select ${bucket("at")} as b, count(*)::int as briefs from briefs where at >= $1 and at < $2 group by 1)
     select to_char(buckets.b, 'YYYY-MM-DD"T"HH24:MI') as t, coalesce(v.visits, 0) as visits, coalesce(v.pageviews, 0) as pageviews, coalesce(br.briefs, 0) as briefs
     from buckets left join v on v.b = buckets.b left join br on br.b = buckets.b order by buckets.b`,
    params,
  );
  return rows.map((row) => ({ t: s(row.t), visits: n(row.visits), pageviews: n(row.pageviews), briefs: n(row.briefs) }));
}

export type Entry = { label: string; value: number; extra?: number; extra2?: number };

async function top(query: string, params: unknown[]): Promise<Entry[]> {
  const rows = await sql(query, params);
  return rows.map((row: Row) => ({ label: s(row.label), value: n(row.value), ...(row.extra !== undefined ? { extra: n(row.extra) } : {}), ...(row.extra2 !== undefined ? { extra2: n(row.extra2) } : {}) }));
}

const where = `where at >= $1 and at < $2`;

export async function topPages(range: Range, limit = 8): Promise<Entry[]> {
  return top(
    `select path as label, count(distinct ${VISIT})::int as value, count(*)::int as extra, coalesce(round(avg(nullif(duration, 0))), 0)::int as extra2 from pageviews ${where} group by path order by 2 desc, 3 desc limit $3`,
    [range.from.toISOString(), range.to.toISOString(), limit],
  );
}

export async function topSources(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select source as label, count(distinct ${VISIT})::int as value, count(*)::int as extra from pageviews ${where} group by source order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topReferrers(range: Range, limit = 10): Promise<Entry[]> {
  return top(`select referrer as label, count(distinct ${VISIT})::int as value from pageviews ${where} and referrer is not null group by referrer order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topCampaigns(range: Range, limit = 10): Promise<Entry[]> {
  return top(
    `select campaign || ' · ' || source || coalesce(' · ' || medium, '') as label, count(distinct ${VISIT})::int as value from pageviews ${where} and campaign is not null group by 1 order by 2 desc limit $3`,
    [range.from.toISOString(), range.to.toISOString(), limit],
  );
}

export async function topCountries(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select coalesce(country, '??') as label, count(distinct ${VISIT})::int as value from pageviews ${where} group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topCities(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select city as label, count(distinct ${VISIT})::int as value from pageviews ${where} and city is not null group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function byColumn(range: Range, column: "device" | "browser" | "os" | "lang", limit = 6): Promise<Entry[]> {
  return top(`select coalesce(${column}, 'Other') as label, count(distinct ${VISIT})::int as value from pageviews ${where} group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

/** Page views per weekday (0 = Sunday) and hour, Jakarta time. */
export async function heatmap(range: Range): Promise<number[][]> {
  const rows = await sql(`select extract(dow from ${JKT})::int as d, extract(hour from ${JKT})::int as h, count(*)::int as c from pageviews ${where} group by 1, 2`, [range.from.toISOString(), range.to.toISOString()]);
  const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const row of rows) grid[n(row.d)]![n(row.h)] = n(row.c);
  return grid;
}

export async function topEvents(range: Range, name: string, limit = 8): Promise<Entry[]> {
  return top(`select coalesce(label, '') as label, count(*)::int as value, count(distinct ${VISIT})::int as extra from events ${where} and name = $3 group by 1 order by 2 desc limit $4`, [range.from.toISOString(), range.to.toISOString(), name, limit]);
}

export type Funnel = { visits: number; contact: number; built: number; sent: number };

/** How many visits reached the contact section, built a brief and sent one. */
export async function funnel(range: Range): Promise<Funnel> {
  const params = [range.from.toISOString(), range.to.toISOString()];
  const [visits, steps, sent] = await Promise.all([
    sql(`select count(distinct ${VISIT})::int as n from pageviews ${where}`, params),
    sql(`select name, count(distinct ${VISIT})::int as n from events ${where} and name in ('contact_view', 'brief_built') group by name`, params),
    sql(`select count(*)::int as n from briefs ${where}`, params),
  ]);
  const of = (name: string) => n(steps.find((row) => row.name === name)?.n);
  return { visits: n(visits[0]?.n), contact: of("contact_view"), built: of("brief_built"), sent: n(sent[0]?.n) };
}

export type Live = { visitors: number; pages: Entry[] };

/** Who is on the site right now: visitors seen in the last five minutes. */
export async function live(): Promise<Live> {
  const rows = await sql(`select path as label, count(distinct visitor)::int as value from pageviews where at > now() - interval '5 minutes' group by path order by 2 desc limit 5`);
  const total = await sql(`select count(distinct visitor)::int as n from pageviews where at > now() - interval '5 minutes'`);
  return { visitors: n(total[0]?.n), pages: rows.map((row) => ({ label: s(row.label), value: n(row.value) })) };
}

/* ---------- briefs ---------- */

export const BRIEF_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type BriefStatus = (typeof BRIEF_STATUSES)[number];

export function isBriefStatus(value: unknown): value is BriefStatus {
  return typeof value === "string" && (BRIEF_STATUSES as readonly string[]).includes(value);
}

export type Brief = {
  id: number;
  at: string;
  name: string;
  business: string;
  reach: string;
  services: string[];
  pack: string;
  timeline: string;
  details: string;
  lang: string;
  country: string;
  source: string;
  delivered: boolean | null;
  status: BriefStatus;
  notes: string;
  updatedAt: string;
  /** The package chosen in the builder or on the form, and what it came to at the published prices. */
  selection: Selection | null;
  estimate: Quote | null;
  /** The reference the visitor saw after sending, such as AS-9F3A7C. */
  code: string;
  /** The answers of the longer form. Null on briefs from the short form. */
  intake: Intake | null;
  files: BriefFile[];
};

/** A file sent with a brief, without its contents. */
export type BriefFile = { id: number; slot: string; name: string; type: string; size: number };

function jsonOf(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
}

function toBrief(row: Row): Brief {
  return {
    id: n(row.id),
    at: new Date(row.at as string).toISOString(),
    name: s(row.name),
    business: s(row.business),
    reach: s(row.reach),
    services: Array.isArray(row.services) ? row.services.map(String) : [],
    pack: s(row.pack),
    timeline: s(row.timeline),
    details: s(row.details),
    lang: s(row.lang),
    country: s(row.country),
    source: s(row.source),
    delivered: row.delivered == null ? null : Boolean(row.delivered),
    status: isBriefStatus(row.status) ? row.status : "new",
    notes: s(row.notes),
    updatedAt: new Date(row.updated_at as string).toISOString(),
    selection: readSelection(jsonOf(row.selection)),
    estimate: readQuote(jsonOf(row.estimate)),
    code: briefCode(s(row.client_id)),
    intake: readIntake(jsonOf(row.intake)),
    files: [],
  };
}

/** Adds the list of attached files to each brief, in one query for all of them. */
async function withFiles(briefs: Brief[]): Promise<Brief[]> {
  if (!briefs.length) return briefs;
  const rows = await sql(`select id, brief_id, slot, name, type, size from brief_files where brief_id = any($1::bigint[]) order by id`, [briefs.map((brief) => brief.id)]);
  const byBrief = new Map<number, BriefFile[]>();
  for (const row of rows) {
    const list = byBrief.get(n(row.brief_id)) ?? [];
    list.push({ id: n(row.id), slot: s(row.slot), name: s(row.name), type: s(row.type), size: n(row.size) });
    byBrief.set(n(row.brief_id), list);
  }
  return briefs.map((brief) => ({ ...brief, files: byBrief.get(brief.id) ?? [] }));
}

export async function listBriefs({ status, limit = 100 }: { status?: BriefStatus | "all"; limit?: number } = {}): Promise<Brief[]> {
  const rows =
    status && status !== "all"
      ? await sql(`select * from briefs where status = $1 order by at desc limit $2`, [status, limit])
      : await sql(`select * from briefs order by at desc limit $1`, [limit]);
  return withFiles(rows.map(toBrief));
}

export async function briefCounts(): Promise<Record<BriefStatus | "all", number>> {
  const rows = await sql(`select status, count(*)::int as n from briefs group by status`);
  const counts = { all: 0, new: 0, contacted: 0, quoted: 0, won: 0, lost: 0 } as Record<BriefStatus | "all", number>;
  for (const row of rows) {
    if (isBriefStatus(row.status)) counts[row.status] = n(row.n);
    counts.all += n(row.n);
  }
  return counts;
}

export async function getBrief(id: number): Promise<Brief | null> {
  const rows = await sql(`select * from briefs where id = $1`, [id]);
  return rows[0] ? (await withFiles([toBrief(rows[0])]))[0]! : null;
}

export async function updateBrief(id: number, patch: { status?: BriefStatus; notes?: string }): Promise<void> {
  if (patch.status) await sql(`update briefs set status = $2, updated_at = now() where id = $1`, [id, patch.status]);
  if (patch.notes !== undefined) await sql(`update briefs set notes = $2, updated_at = now() where id = $1`, [id, patch.notes.slice(0, 4000)]);
}

export async function deleteBrief(id: number): Promise<void> {
  await sql(`delete from briefs where id = $1`, [id]);
}

/** The briefs that belong to an account. An email address alone is no proof: sign-up does not verify it. */
export async function briefsForUser(userId: number): Promise<Brief[]> {
  const rows = await sql(`select * from briefs where user_id = $1 order by at desc limit 20`, [userId]);
  return withFiles(rows.map(toBrief));
}

/**
 * Links briefs sent just before someone signed in. Both must match: the email address in the
 * brief, and today's visitor code of the browser that sent it. Whoever only knows another
 * person's address never gets to see that person's briefs.
 */
export async function claimBriefs(user: { id: number; email: string }, visitorId: string | undefined): Promise<void> {
  if (!visitorId) return;
  // The contact field holds an email address, a number, or "address / number" from the longer form.
  await sql(
    `update briefs set user_id = $1 where user_id is null and visitor = $3
     and (lower(reach) = lower($2) or split_part(lower(reach), ' / ', 1) = lower($2) or split_part(lower(reach), ' / ', 2) = lower($2))`,
    [user.id, user.email, visitorId],
  );
}

/* ---------- chat ---------- */

export type Conversation = { id: string; startedAt: string; lang: string; mode: string; messages: number; first: string; who: string };
export type ChatTurn = { id: number; at: string; question: string; reply: string; mode: string; ms: number };

export async function listConversations(range: Range, limit = 60): Promise<Conversation[]> {
  const rows = await sql(
    `select c.conversation as id, min(c.at) as started, max(c.lang) as lang, max(c.mode) as mode, count(*)::int as messages,
            (array_agg(c.question order by c.at))[1] as first, max(u.name) as who
     from chat_messages c left join users u on u.id = c.user_id
     where c.at >= $1 and c.at < $2 and c.conversation is not null group by c.conversation order by started desc limit $3`,
    [range.from.toISOString(), range.to.toISOString(), limit],
  );
  return rows.map((row) => ({ id: s(row.id), startedAt: new Date(row.started as string).toISOString(), lang: s(row.lang), mode: s(row.mode), messages: n(row.messages), first: s(row.first), who: s(row.who) }));
}

export async function conversationTurns(id: string): Promise<ChatTurn[]> {
  const rows = await sql(`select id, at, question, reply, mode, ms from chat_messages where conversation = $1 order by at`, [id]);
  return rows.map((row) => ({ id: n(row.id), at: new Date(row.at as string).toISOString(), question: s(row.question), reply: s(row.reply), mode: s(row.mode), ms: n(row.ms) }));
}

export async function recentQuestions(range: Range, limit = 8): Promise<{ at: string; question: string; lang: string }[]> {
  const rows = await sql(`select at, question, lang from chat_messages ${where} order by at desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
  return rows.map((row) => ({ at: new Date(row.at as string).toISOString(), question: s(row.question), lang: s(row.lang) }));
}
