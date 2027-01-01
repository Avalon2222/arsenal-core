import type { Currency } from "../../content/pricing.ts";
import { sql } from "../db/index.ts";
import { DEFAULT_TARGET, MAX_TARGET } from "./board.ts";
import type { BriefStatus } from "./board.ts";

/* ---------- the month's target ---------- */

export async function monthTarget(): Promise<number> {
  const value = Number((await sql(`select value from meta where key = 'month_target'`))[0]?.value);
  return Number.isInteger(value) && value >= 1 && value <= MAX_TARGET ? value : DEFAULT_TARGET;
}

export async function setMonthTarget(target: number): Promise<void> {
  const value = Math.max(1, Math.min(MAX_TARGET, Math.round(target)));
  await sql(`insert into meta (key, value) values ('month_target', $1) on conflict (key) do update set value = excluded.value`, [String(value)]);
}

/* ---------- clients a founder writes down ---------- */

export type NewClient = { name: string; business: string; reach: string; source: string; details: string; status: BriefStatus; value: number | null; currency: Currency; ownerId: number | null };

/** Someone who came by phone, WhatsApp or a friend: the same kind of record as a brief from the site. */
export async function createClient(client: NewClient, userId: number): Promise<number> {
  const rows = await sql(
    `insert into briefs (client_id, origin, name, business, reach, source, details, status, value, currency, owner_id, lang, delivered, answered_at, won_at)
     values ($1, 'manual', $2, nullif($3, ''), $4, nullif($5, ''), $6, $7, $8, $9, $10, 'id', null, case when $7 <> 'new' then now() end, case when $7 = 'won' then now() end) returning id`,
    [crypto.randomUUID().replace(/-/g, ""), client.name, client.business, client.reach, client.source, client.details, client.status, client.value, client.currency, client.ownerId],
  );
  const id = Number(rows[0]!.id);
  await sql(`insert into brief_log (brief_id, user_id, kind, detail) values ($1, $2, 'created', $3)`, [id, userId, client.status]);
  return id;
}

/* ---------- history ---------- */

export type LogEntry = { id: number; briefId: number; at: string; who: string; kind: string; detail: string };

/** What the founders changed, newest first. */
export async function briefLog(limit = 400): Promise<LogEntry[]> {
  const rows = await sql(`select l.id, l.brief_id, l.at, l.kind, l.detail, u.name as who from brief_log l left join users u on u.id = l.user_id order by l.at desc, l.id desc limit $1`, [limit]);
  return rows.map((row) => ({ id: Number(row.id), briefId: Number(row.brief_id), at: new Date(row.at as string).toISOString(), who: row.who ? String(row.who) : "", kind: String(row.kind), detail: String(row.detail ?? "") }));
}

