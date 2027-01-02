import { sql } from "../db/index.ts";
import { engaged } from "./queries.ts";
import type { Entry } from "./queries.ts";
import type { Range } from "./range.ts";

/**
 * Visitors one by one. A visitor is a code that exists for one day (see visitor.ts), so a row
 * is one visit, never a person over time. The code is not tied to a name here: who sent a brief
 * is on the clients page, and the two are kept apart on purpose.
 */

const n = (value: unknown) => Number(value ?? 0);
const s = (value: unknown) => (value == null ? "" : String(value));
const iso = (value: unknown) => new Date(value as string).toISOString();
const window = (range: Pick<Range, "from" | "to">) => [range.from.toISOString(), range.to.toISOString()];

export type Visit = {
  code: string;
  at: string;
  lastAt: string;
  views: number;
  seconds: number;
  scroll: number;
  source: string;
  campaign: string;
  country: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  lang: string;
  entry: string;
  demos: number;
  asked: number;
  contact: boolean;
  sent: boolean;
  online: boolean;
};

export async function listVisits(range: Range, limit = 300): Promise<Visit[]> {
  const rows = await sql(
    `select visitor, min(at) as at, max(at) as last_at, count(*)::int as views, sum(coalesce(duration, 0))::int as seconds, max(coalesce(scroll, 0))::int as scroll,
            (array_agg(source order by at, id))[1] as source, max(campaign) as campaign, max(country) as country, max(city) as city, max(device) as device, max(browser) as browser, max(os) as os,
            (array_agg(lang order by at desc))[1] as lang, (array_agg(path order by at, id))[1] as entry
     from pageviews where at >= $1 and at < $2${engaged(range.real)} group by visitor order by max(at) desc limit $3`,
    [...window(range), limit],
  );
  // Asked apart and matched here: joined in the database, a large events table made this page wait for seconds.
  const did = new Map(
    (
      await sql(
        `select visitor, count(*) filter (where name = 'demo_click')::int as demos, count(*) filter (where name = 'chat_message')::int as asked,
                bool_or(name = 'contact_view') as contact, bool_or(name = 'brief_sent') as sent, max(at) as last_at
         from events where at >= $1 and at < $2 group by visitor`,
        window(range),
      )
    ).map((row) => [s(row.visitor), row] as const),
  );
  const fresh = Date.now() - 5 * 60_000;
  return rows
    .map((row) => {
      const events = did.get(s(row.visitor));
      const lastAt = [iso(row.last_at), events ? iso(events.last_at) : ""].sort().at(-1)!;
      return {
        code: s(row.visitor),
        at: iso(row.at),
        lastAt,
        views: n(row.views),
        seconds: n(row.seconds),
        scroll: n(row.scroll),
        source: s(row.source),
        campaign: s(row.campaign),
        country: s(row.country),
        city: s(row.city),
        device: s(row.device),
        browser: s(row.browser),
        os: s(row.os),
        lang: s(row.lang),
        entry: s(row.entry),
        demos: n(events?.demos),
        asked: n(events?.asked),
        contact: events?.contact === true,
        sent: events?.sent === true,
        online: Date.parse(lastAt) > fresh,
      };
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export type Step = { at: string; kind: string; label: string; seconds: number; scroll: number };

/** Everything one visitor did, in order. */
export async function trailOf(code: string): Promise<Step[]> {
  const [views, events] = await Promise.all([
    sql(`select at, path, duration, scroll from pageviews where visitor = $1 order by at, id limit 100`, [code]),
    sql(`select at, name, label from events where visitor = $1 order by at, id limit 200`, [code]),
  ]);
  return [
    ...views.map((row) => ({ at: iso(row.at), kind: "view", label: s(row.path), seconds: n(row.duration), scroll: n(row.scroll) })),
    ...events.map((row) => ({ at: iso(row.at), kind: s(row.name), label: s(row.label), seconds: 0, scroll: 0 })),
  ].sort((a, b) => a.at.localeCompare(b.at));
}

/** How many visits the filter leaves out. */
export async function idleVisits(range: Range): Promise<number> {
  const rows = await sql(
    `select count(distinct visitor)::int as n from pageviews where at >= $1 and at < $2 and visitor not in (select visitor from pageviews where at >= $1 and at < $2${engaged(true)})`,
    window(range),
  );
  return n(rows[0]?.n);
}

/* ---------- where they are ---------- */

export type Region = { country: string; visits: number; seconds: number; cities: Entry[] };

export async function regions(range: Range): Promise<Region[]> {
  const rows = await sql(
    `select coalesce(country, '??') as country, coalesce(city, '') as city, count(distinct visitor)::int as visits, coalesce(avg(nullif(duration, 0)), 0)::int as seconds
     from pageviews where at >= $1 and at < $2${engaged(range.real)} group by 1, 2 order by 3 desc`,
    window(range),
  );
  const list = new Map<string, Region & { weight: number }>();
  for (const row of rows) {
    const country = s(row.country);
    const visits = n(row.visits);
    const region = list.get(country) ?? { country, visits: 0, seconds: 0, cities: [], weight: 0 };
    region.visits += visits;
    region.weight += n(row.seconds) * visits;
    if (row.city) region.cities.push({ label: s(row.city), value: visits });
    list.set(country, region);
  }
  return [...list.values()].map(({ weight, ...region }) => ({ ...region, seconds: region.visits ? Math.round(weight / region.visits) : 0 })).sort((a, b) => b.visits - a.visits);
}

/** Countries with someone on the site in the last five minutes. */
export async function liveCountries(): Promise<string[]> {
  return (await sql(`select distinct country from pageviews where at > now() - interval '5 minutes' and country is not null`)).map((row) => s(row.country));
}

/* ---------- what just happened ---------- */

export type News = { kind: "visit" | "demo" | "cta" | "search" | "brief" | "chat" | "whatsapp" | "instagram" | "user"; at: string; label: string; place: string; country: string; id: string };

/** The latest from every corner of the studio, newest first. */
export async function news(limit = 12): Promise<News[]> {
  const rows = await sql(
    `select * from (
       (select 'visit' as kind, at, source as label, city as place, country, '' as id from (
          select distinct on (visitor) visitor, at, source, city, country from pageviews
          where at > now() - interval '3 days' and visitor in (select visitor from pageviews where at > now() - interval '3 days' group by visitor having count(*) > 1 or max(coalesce(duration, 0)) >= 10)
          order by visitor, at, id) first order by at desc limit $1)
       union all
       (select case name when 'demo_click' then 'demo' else name end, e.at, e.label, p.city, p.country, '' from events e
          left join lateral (select city, country from pageviews where visitor = e.visitor limit 1) p on true
          where e.name in ('demo_click', 'cta', 'search') and e.at > now() - interval '30 days' order by e.at desc limit $1)
       union all
       (select 'brief', at, name || coalesce(' · ' || business, ''), '', country, id::text from briefs where origin = 'web' order by at desc limit $1)
       union all
       (select 'chat', at, question, '', null, conversation from chat_messages order by at desc limit $1)
       union all
       (select c.channel, m.at, coalesce(nullif(c.name, ''), nullif('@' || c.handle, '@'), c.phone, ''), m.body, null, c.id::text from wa_messages m join wa_contacts c on c.id = m.contact_id where m.author = 'customer' order by m.at desc limit $1)
       union all
       (select 'user', created_at, name, city, null, id::text from users where role = 'member' order by created_at desc limit $1)
     ) t order by at desc limit $1`,
    [limit],
  );
  return rows.map((row) => ({ kind: s(row.kind) as News["kind"], at: iso(row.at), label: s(row.label).slice(0, 160), place: s(row.place).slice(0, 160), country: s(row.country), id: s(row.id) }));
}

/* ---------- the assistant on the site ---------- */

export type ChatStats = { conversations: number; questions: number; aiShare: number; ms: number };

export async function chatStats(range: Range): Promise<ChatStats> {
  const [row] = await sql(
    `select count(distinct conversation)::int as conversations, count(*)::int as questions, count(*) filter (where mode = 'ai')::int as ai, coalesce(avg(ms) filter (where mode = 'ai'), 0)::int as ms
     from chat_messages where at >= $1 and at < $2`,
    window(range),
  );
  const questions = n(row?.questions);
  return { conversations: n(row?.conversations), questions, aiShare: questions ? Math.round((n(row?.ai) / questions) * 100) : 0, ms: n(row?.ms) };
}

/** What a question is about, by the words in it. The first topic that fits counts, so the specific ones come first. */
export const TOPICS = [
  { id: "contact", words: /\b(kontak|hubungi|telepon|telp|nomor|whats?app (?:kamu|kalian|anda|number)|ketemu|meeting|call|contact|reach you|alamat|kantor|office|located)\b/i },
  { id: "price", words: /\b(harga\w*|biaya\w*|berapa(?:an)? (?:duit|rupiah|untuk|buat|website|ya|sih)|tarif|murah|diskon|promo|bayar\w*|cicil\w*|price\w*|cost\w*|how much|budget|discount|pay\w*)\b/i },
  { id: "time", words: /\b(berapa (?:lama|hari|minggu)|kapan|lama|deadline|cepat|how long|how fast|when|timeline|days|weeks)\b/i },
  { id: "chatbot", words: /\b(chat ?bot\w*|bot|whats?app|wa|asisten|assistant)\b/i },
  { id: "dashboard", words: /\b(dashboard\w*|data|analytics?|analitik|laporan|grafik|report\w*|excel|spreadsheets?|sheets?)\b/i },
  { id: "automation", words: /\b(otoma\w*|automat\w*|workflows?|integrasi|integrat\w*)\b/i },
  { id: "website", words: /\b(web|websites?|situs|landing ?page|toko online|online shop|domain|hosting|seo)\b/i },
  { id: "work", words: /\b(porto\w*|contoh\w*|demo\w*|karya|hasil|klien|examples?|clients?|projects?|proyek)\b/i },
] as const;
export type Topic = (typeof TOPICS)[number]["id"] | "other";

export function topicOf(question: string): Topic {
  return TOPICS.find((topic) => topic.words.test(question))?.id ?? "other";
}

export async function topTopics(range: Range): Promise<Entry[]> {
  const rows = await sql(`select question from chat_messages where at >= $1 and at < $2 order by at desc limit 2000`, window(range));
  const counts = new Map<Topic, number>();
  for (const row of rows) {
    const topic = topicOf(s(row.question));
    counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => Number(a.label === "other") - Number(b.label === "other") || b.value - a.value);
}

/* ---------- finding something again ---------- */

export type Hit = { kind: "client" | "chat" | "whatsapp" | "instagram" | "user"; id: string; title: string; sub: string; at: string };

/** One search over clients, conversations, messages and accounts. */
export async function searchStudio(query: string, limit = 6): Promise<Hit[]> {
  const text = query.trim().slice(0, 80);
  if (text.length < 2) return [];
  const like = `%${text.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await sql(
    `(select 'client' as kind, id::text as id, name || coalesce(' · ' || business, '') as title, details as sub, at from briefs
        where name ilike $1 or business ilike $1 or reach ilike $1 or details ilike $1 or notes ilike $1 or ($3 <> '' and left(client_id, 6) ilike $3) order by at desc limit $2)
     union all
     (select 'chat', conversation, (array_agg(question order by at))[1], (array_agg(question order by (question ilike $1) desc, at))[1], max(at) from chat_messages
        where conversation in (select conversation from chat_messages where question ilike $1 or reply ilike $1) group by conversation order by max(at) desc limit $2)
     union all
     (select c.channel, c.id::text, coalesce(nullif(c.name, ''), nullif('@' || c.handle, '@'), c.phone, ''), coalesce((select body from wa_messages m where m.contact_id = c.id and m.body ilike $1 order by m.at desc limit 1), c.phone, ''), c.last_at from wa_contacts c
        where c.name ilike $1 or c.handle ilike $1 or c.phone ilike $1 or exists (select 1 from wa_messages m where m.contact_id = c.id and m.body ilike $1) order by c.last_at desc limit $2)
     union all
     (select 'user', id::text, name, email, created_at from users where name ilike $1 or email ilike $1 or company ilike $1 order by created_at desc limit $2)`,
    [like, limit, /^AS-[A-Z0-9]{2,6}$/i.test(text) ? `${text.slice(3)}%` : ""],
  );
  return rows.map((row) => ({ kind: s(row.kind) as Hit["kind"], id: s(row.id), title: s(row.title).slice(0, 120), sub: s(row.sub).slice(0, 140), at: iso(row.at) }));
}
