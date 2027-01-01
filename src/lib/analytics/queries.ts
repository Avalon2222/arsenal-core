import { sql } from "../db/index.ts";
import { isCurrency, readQuote, readSelection } from "../../content/pricing.ts";
import type { Currency, Quote, Selection } from "../../content/pricing.ts";
import type { Row } from "../db/index.ts";
import { briefCode } from "../brief.ts";
import { readIntake } from "../intake.ts";
import type { Intake } from "../intake.ts";
import { isBriefStatus, isStage } from "./board.ts";
import type { BriefStatus, Stage } from "./board.ts";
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

type Window = { from: Date; to: Date; real?: boolean };

/**
 * Keeps the visitors who did something in the period ($1 to $2): opened a second page, stayed ten
 * seconds, or used a button. What is left out is mostly crawlers that pass for a normal browser.
 */
export const engaged = (real: boolean | undefined, column = "visitor") =>
  real
    ? ` and ${column} in (select visitor from pageviews where at >= $1 and at < $2 group by visitor having count(*) > 1 or max(coalesce(duration, 0)) >= 10 union select visitor from events where at >= $1 and at < $2)`
    : "";

export type Totals = {
  visits: number;
  pageviews: number;
  briefs: number;
  chats: number;
  avgDuration: number;
  bounceRate: number;
  pagesPerVisit: number;
};

async function totalsFor({ from, to, real }: Window): Promise<Totals> {
  const params = [from.toISOString(), to.toISOString()];
  const [views, briefs, chats, bounce] = await Promise.all([
    sql(`select count(*)::int as pageviews, count(distinct ${VISIT})::int as visits, avg(nullif(duration, 0)) as dur from pageviews where at >= $1 and at < $2${engaged(real)}`, params),
    sql(`select count(*)::int as n from briefs where at >= $1 and at < $2 and origin = 'web'`, params),
    sql(`select count(distinct conversation)::int as n from chat_messages where at >= $1 and at < $2`, params),
    sql(`select count(*)::int as visits, count(*) filter (where views = 1)::int as single from (select ${VISIT} as v, count(*) as views from pageviews where at >= $1 and at < $2${engaged(real)} group by 1) t`, params),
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
  const [now, before] = await Promise.all([totalsFor(range), totalsFor({ from: range.prevFrom, to: range.prevTo, real: range.real })]);
  return { now, before };
}

/**
 * Whether counting had already begun when the period before started. Without this, the first
 * weeks are compared with a period that was mostly not counted, and every number looks like a boom.
 */
export async function hasBefore(range: Pick<Range, "prevFrom">): Promise<boolean> {
  const rows = await sql(`select min(at) < $1::timestamptz + interval '1 day' as counted from pageviews`, [range.prevFrom.toISOString()]);
  return rows[0]?.counted === true;
}

export type Point = { t: string; visits: number; pageviews: number; briefs: number; chats: number };

/** Visits, page views, briefs and chat conversations per hour, day or week across the range, with empty buckets filled in. */
export async function series(range: Pick<Range, "from" | "to" | "unit" | "real">): Promise<Point[]> {
  const unit = range.unit;
  const step = unit === "hour" ? "1 hour" : unit === "day" ? "1 day" : "1 week";
  const params = [range.from.toISOString(), range.to.toISOString()];
  const bucket = (column: string) => `date_trunc('${unit}', ${column} + interval '7 hours')`;
  const rows = await sql(
    `with buckets as (
       select generate_series(date_trunc('${unit}', $1::timestamptz + interval '7 hours'), $2::timestamptz + interval '7 hours' - interval '1 second', interval '${step}') as b
     ),
     v as (select ${bucket("at")} as b, count(*)::int as pageviews, count(distinct ${VISIT})::int as visits from pageviews where at >= $1 and at < $2${engaged(range.real)} group by 1),
     br as (select ${bucket("at")} as b, count(*)::int as briefs from briefs where at >= $1 and at < $2 and origin = 'web' group by 1),
     ch as (select ${bucket("at")} as b, count(distinct conversation)::int as chats from chat_messages where at >= $1 and at < $2 group by 1)
     select to_char(buckets.b, 'YYYY-MM-DD"T"HH24:MI') as t, coalesce(v.visits, 0) as visits, coalesce(v.pageviews, 0) as pageviews, coalesce(br.briefs, 0) as briefs, coalesce(ch.chats, 0) as chats
     from buckets left join v on v.b = buckets.b left join br on br.b = buckets.b left join ch on ch.b = buckets.b order by buckets.b`,
    params,
  );
  return rows.map((row) => ({ t: s(row.t), visits: n(row.visits), pageviews: n(row.pageviews), briefs: n(row.briefs), chats: n(row.chats) }));
}

export type Entry = { label: string; value: number; extra?: number; extra2?: number };

async function top(query: string, params: unknown[]): Promise<Entry[]> {
  const rows = await sql(query, params);
  return rows.map((row: Row) => ({ label: s(row.label), value: n(row.value), ...(row.extra !== undefined ? { extra: n(row.extra) } : {}), ...(row.extra2 !== undefined ? { extra2: n(row.extra2) } : {}) }));
}

const where = `where at >= $1 and at < $2`;

export async function topPages(range: Range, limit = 8): Promise<Entry[]> {
  return top(
    `select path as label, count(distinct ${VISIT})::int as value, count(*)::int as extra, coalesce(round(avg(nullif(duration, 0))), 0)::int as extra2 from pageviews ${where}${engaged(range.real)} group by path order by 2 desc, 3 desc limit $3`,
    [range.from.toISOString(), range.to.toISOString(), limit],
  );
}

export async function topSources(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select source as label, count(distinct ${VISIT})::int as value, count(*)::int as extra from pageviews ${where}${engaged(range.real)} group by source order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topReferrers(range: Range, limit = 10): Promise<Entry[]> {
  return top(`select referrer as label, count(distinct ${VISIT})::int as value from pageviews ${where}${engaged(range.real)} and referrer is not null group by referrer order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topCampaigns(range: Range, limit = 10): Promise<Entry[]> {
  return top(
    `select campaign || ' · ' || source || coalesce(' · ' || medium, '') as label, count(distinct ${VISIT})::int as value from pageviews ${where}${engaged(range.real)} and campaign is not null group by 1 order by 2 desc limit $3`,
    [range.from.toISOString(), range.to.toISOString(), limit],
  );
}

export async function topCountries(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select coalesce(country, '??') as label, count(distinct ${VISIT})::int as value from pageviews ${where}${engaged(range.real)} group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function topCities(range: Range, limit = 8): Promise<Entry[]> {
  return top(`select city as label, count(distinct ${VISIT})::int as value from pageviews ${where}${engaged(range.real)} and city is not null group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

export async function byColumn(range: Range, column: "device" | "browser" | "os" | "lang", limit = 6): Promise<Entry[]> {
  return top(`select coalesce(${column}, 'Other') as label, count(distinct ${VISIT})::int as value from pageviews ${where}${engaged(range.real)} group by 1 order by 2 desc limit $3`, [range.from.toISOString(), range.to.toISOString(), limit]);
}

/** Page views per weekday (0 = Sunday) and hour, Jakarta time. */
export async function heatmap(range: Range): Promise<number[][]> {
  const rows = await sql(`select extract(dow from ${JKT})::int as d, extract(hour from ${JKT})::int as h, count(*)::int as c from pageviews ${where}${engaged(range.real)} group by 1, 2`, [range.from.toISOString(), range.to.toISOString()]);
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
    sql(`select count(distinct ${VISIT})::int as n from pageviews ${where}${engaged(range.real)}`, params),
    sql(`select name, count(distinct ${VISIT})::int as n from events ${where} and name in ('contact_view', 'brief_built') group by name`, params),
    sql(`select count(*)::int as n from briefs ${where} and origin = 'web'`, params),
  ]);
  const of = (name: string) => n(steps.find((row) => row.name === name)?.n);
  // Someone who sent a brief also wrote one, even when that step was not recorded, so no step is smaller than the next.
  const done = n(sent[0]?.n);
  const built = Math.max(of("brief_built"), done);
  return { visits: n(visits[0]?.n), contact: Math.max(of("contact_view"), built), built, sent: done };
}

export type Live = { visitors: number; pages: Entry[] };

/** Who is on the site right now: visitors seen in the last five minutes. */
export async function live(): Promise<Live> {
  const rows = await sql(`select path as label, count(distinct visitor)::int as value from pageviews where at > now() - interval '5 minutes' group by path order by 2 desc limit 5`);
  const total = await sql(`select count(distinct visitor)::int as n from pageviews where at > now() - interval '5 minutes'`);
  return { visitors: n(total[0]?.n), pages: rows.map((row) => ({ label: s(row.label), value: n(row.value) })) };
}

/* ---------- briefs ---------- */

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
  /** "web" came through the site, "manual" was written down by a founder. */
  origin: "web" | "manual";
  /** The founder who takes care of this client. */
  ownerId: number | null;
  /** The price agreed with the client. Null until someone fills it in; the estimate stands in for it. */
  value: number | null;
  currency: Currency;
  paid: number;
  /** When to get in touch again, and when the project is due: YYYY-MM-DD. */
  followAt: string;
  dueAt: string;
  stage: Stage;
  /** When the brief first left "new", and when it became a deal. */
  answeredAt: string | null;
  wonAt: string | null;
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

/** A date column as YYYY-MM-DD. Drivers hand it over as text or as midnight in the server's own time zone. */
function dayOf(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  return String(value).slice(0, 10);
}

const momentOf = (value: unknown) => (value ? new Date(value as string).toISOString() : null);

function toBrief(row: Row): Brief {
  const estimate = readQuote(jsonOf(row.estimate));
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
    estimate,
    code: briefCode(s(row.client_id)),
    intake: readIntake(jsonOf(row.intake)),
    files: [],
    origin: row.origin === "manual" ? "manual" : "web",
    ownerId: row.owner_id == null ? null : n(row.owner_id),
    value: row.value == null ? null : n(row.value),
    currency: isCurrency(row.currency) ? row.currency : (estimate?.currency ?? "IDR"),
    paid: n(row.paid),
    followAt: dayOf(row.follow_at),
    dueAt: dayOf(row.due_at),
    stage: isStage(row.stage) ? row.stage : "blueprint",
    answeredAt: momentOf(row.answered_at),
    wonAt: momentOf(row.won_at),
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

export type BriefPatch = {
  status?: BriefStatus;
  notes?: string;
  ownerId?: number | null;
  value?: number | null;
  currency?: Currency;
  paid?: number;
  followAt?: string;
  dueAt?: string;
  stage?: Stage;
};

const PATCHES: { key: keyof BriefPatch; column: string; kind: string }[] = [
  { key: "status", column: "status", kind: "status" },
  { key: "ownerId", column: "owner_id", kind: "owner" },
  { key: "currency", column: "currency", kind: "currency" },
  { key: "value", column: "value", kind: "value" },
  { key: "paid", column: "paid", kind: "paid" },
  { key: "followAt", column: "follow_at", kind: "follow" },
  { key: "dueAt", column: "due_at", kind: "due" },
  { key: "stage", column: "stage", kind: "stage" },
  { key: "notes", column: "notes", kind: "notes" },
];

/** Changes what the patch names and nothing else, and writes each real change into the history of the client. */
export async function updateBrief(id: number, patch: BriefPatch, userId: number | null = null): Promise<Brief | null> {
  const before = await getBrief(id);
  if (!before) return null;
  const sets: string[] = [];
  const params: unknown[] = [id];
  const log: { kind: string; detail: string }[] = [];
  for (const { key, column, kind } of PATCHES) {
    let value: unknown = patch[key];
    if (value === undefined || value === before[key]) continue;
    if (key === "notes") value = String(value).slice(0, 4000);
    params.push(value === "" && (key === "followAt" || key === "dueAt") ? null : value);
    sets.push(`${column} = $${params.length}`);
    // The notes themselves stay out of the history: they are on the same screen, and may be deleted for a reason.
    log.push({ kind, detail: key === "notes" ? "" : String(value ?? "") });
  }
  if (!sets.length) return before;
  if (patch.status && patch.status !== before.status) {
    sets.push(patch.status === "new" ? "answered_at = null" : "answered_at = coalesce(answered_at, now())");
    sets.push(patch.status === "won" ? "won_at = coalesce(won_at, now())" : "won_at = null");
  }
  await sql(`update briefs set ${sets.join(", ")}, updated_at = now() where id = $1`, params);
  await sql(`insert into brief_log (brief_id, user_id, kind, detail) select $1, $2, l.kind, l.detail from jsonb_to_recordset($3::jsonb) as l(kind text, detail text)`, [id, userId, JSON.stringify(log)]);
  return getBrief(id);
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
