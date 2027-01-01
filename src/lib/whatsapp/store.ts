import { sql } from "../db/index.ts";
import type { Row } from "../db/index.ts";
import type { Channel, WaEvent, WaStatus } from "./events.ts";

/** The chats on the WhatsApp number and in the Instagram inbox: who writes, who answered, and whether the assistant may answer. */

export type WaAuthor = "customer" | "bot" | "founder" | "auto";

export type WaMessage = {
  id: number;
  at: string;
  author: WaAuthor;
  /** Written on the phone ("app"), sent by the assistant or the dashboard ("api"). */
  origin: string;
  kind: string;
  body: string;
  status: WaStatus | null;
  error: string;
  /** The post a comment was written under. */
  link: string;
};

export type WaChat = {
  id: number;
  channel: Channel;
  phone: string;
  /** The person's WhatsApp id, or their Instagram-scoped id. */
  waId: string;
  name: string;
  /** The Instagram username, once known. */
  handle: string;
  lastAt: string;
  lastInAt: string | null;
  lastBody: string;
  lastKind: string;
  lastAuthor: WaAuthor | null;
  /** The switch of this chat. */
  bot: boolean;
  /** A founder answered in person, so the assistant stays quiet until this moment. */
  pausedUntil: string | null;
  needsHuman: boolean;
  handledAt: string | null;
  founderAt: string | null;
};

/** After a founder answers in person the assistant leaves that chat alone for this many days. */
export const PAUSE_DAYS = 7;
/** WhatsApp and Instagram let a business write freely for 24 hours after the customer's last message. */
export const REPLY_WINDOW_MS = 24 * 3600_000;
/** The app sends its own greeting within seconds of a first message. That is not a founder taking over. */
const GREETING_SECONDS = 8;
const GREETING_QUIET_DAYS = 14;
/** What a founder passes on from the app without answering: a shared post, a sticker or a heart. The assistant stays in such a chat. */
const PASSED_ON = "('share', 'story', 'sticker')";

const iso = (value: unknown): string | null => (value ? new Date(value as string).toISOString() : null);
const str = (value: unknown): string => (value === null || value === undefined ? "" : String(value));

/* ---------- writing ---------- */

/** The contact behind a phone number or WhatsApp id. Fills in whichever of the two was missing. */
export async function contactFor(event: Pick<WaEvent, "channel" | "phone" | "waId" | "name">): Promise<number> {
  const find = () => sql(`select id, phone, wa_id, name from wa_contacts where ($1 <> '' and phone = $1) or ($2 <> '' and wa_id = $2) order by (phone = $1) desc nulls last limit 1`, [event.phone, event.waId]);
  let [row] = await find();
  if (!row) {
    await sql(`insert into wa_contacts (phone, wa_id, name, channel) values (nullif($1, ''), nullif($2, ''), $3, $4) on conflict do nothing`, [event.phone, event.waId, event.name, event.channel]);
    [row] = await find();
  }
  const id = Number(row!.id);
  if ((event.name && event.name !== row!.name) || (event.phone && !row!.phone) || (event.waId && !row!.wa_id)) {
    await sql(
      `update wa_contacts set
        name = coalesce(nullif($2, ''), name),
        phone = case when phone is null and not exists (select 1 from wa_contacts where phone = $3) then nullif($3, '') else phone end,
        wa_id = case when wa_id is null and not exists (select 1 from wa_contacts where wa_id = $4) then nullif($4, '') else wa_id end
       where id = $1`,
      [id, event.name, event.phone, event.waId],
    );
  }
  return id;
}

/** Stores a customer's message. Null when it was already there, which is how repeated webhook calls are ignored. */
export async function saveInbound(event: WaEvent): Promise<{ contactId: number; messageId: number } | null> {
  const contactId = await contactFor(event);
  const at = event.at.toISOString();
  const rows = await sql(
    `insert into wa_messages (contact_id, wamid, at, author, origin, kind, body) values ($1, $2, $3, 'customer', 'app', $4, $5) on conflict (wamid) do nothing returning id`,
    [contactId, event.wamid, at, event.kind, event.body],
  );
  if (!rows.length) return null;
  await sql(`update wa_contacts set last_at = greatest(last_at, $2::timestamptz), last_in_at = greatest(coalesce(last_in_at, $2::timestamptz), $2::timestamptz) where id = $1`, [contactId, at]);
  await markGreetings(contactId);
  return { contactId, messageId: Number(rows[0]!.id) };
}

/** Stores a comment under one of our posts in the chat of its writer. Null when it was already there. It does not open the 24 hours in which we may write to someone. */
export async function saveComment(comment: { id: string; at: Date; text: string; waId: string }): Promise<{ contactId: number; messageId: number } | null> {
  const contactId = await contactFor({ channel: "instagram", phone: "", waId: comment.waId, name: "" });
  const at = comment.at.toISOString();
  const rows = await sql(
    `insert into wa_messages (contact_id, wamid, at, author, origin, kind, body) values ($1, $2, $3, 'customer', 'app', 'comment', $4) on conflict (wamid) do nothing returning id`,
    [contactId, comment.id, at, comment.text.slice(0, 2200)],
  );
  if (!rows.length) return null;
  await sql(`update wa_contacts set last_at = greatest(last_at, $2::timestamptz) where id = $1`, [contactId, at]);
  return { contactId, messageId: Number(rows[0]!.id) };
}

export async function setLink(messageId: number, link: string): Promise<void> {
  await sql(`update wa_messages set link = $2 where id = $1`, [messageId, link]);
}

/** Whether a comment is part of a conversation we had with this person under a post. */
export async function inOurThread(contactId: number, commentId: string): Promise<boolean> {
  return (await sql(`select 1 from wa_messages where contact_id = $1 and kind = 'comment' and wamid = $2`, [contactId, commentId])).length > 0;
}

export async function recentCommentReplies(contactId: number): Promise<number> {
  const [row] = await sql(`select count(*) as n from wa_messages where contact_id = $1 and author = 'bot' and kind = 'comment' and at > now() - interval '1 hour'`, [contactId]);
  return Number(row!.n);
}

/** True for one caller per `gapMs`, across all servers. */
export async function takeTurn(key: string, gapMs: number, now = Date.now()): Promise<boolean> {
  const rows = await sql(`insert into meta (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value where meta.value::bigint <= $3 returning key`, [key, String(now), now - gapMs]);
  return rows.length > 0;
}

/** Stores a message that went out: from the phone, or through the API by another tool. Ours are already there. */
export async function saveOutbound(event: WaEvent): Promise<void> {
  const contactId = await contactFor(event);
  const at = event.at.toISOString();
  const rows = await sql(
    `insert into wa_messages (contact_id, wamid, at, author, origin, kind, body, status) values ($1, $2, $3, 'founder', $4, $5, $6, 'sent') on conflict (wamid) do nothing returning id`,
    [contactId, event.wamid, at, event.origin, event.kind, event.body],
  );
  if (!rows.length) return;
  await sql(`update wa_contacts set last_at = greatest(last_at, $2::timestamptz) where id = $1`, [contactId, at]);
  if (event.origin !== "app") return;
  await markGreetings(contactId);
  await sql(`update wa_contacts set needs_human = false where id = $1 and exists (select 1 from wa_messages where wamid = $2 and author = 'founder' and kind not in ${PASSED_ON})`, [contactId, event.wamid]);
}

/**
 * Relabels the automatic greeting of the WhatsApp Business app. It leaves the phone within seconds of a
 * first message, or the first one after two quiet weeks. Runs from both sides because the two webhook
 * calls can arrive in either order.
 */
async function markGreetings(contactId: number): Promise<void> {
  await sql(
    `update wa_messages g set author = 'auto'
     where g.contact_id = $1 and g.author = 'founder' and g.origin = 'app'
       and exists (
         select 1 from wa_messages q where q.contact_id = g.contact_id and q.author = 'customer'
           and g.at between q.at and q.at + make_interval(secs => $2)
           and not exists (
             select 1 from wa_messages e where e.contact_id = g.contact_id and e.id <> g.id and e.author <> 'auto'
               and e.at < q.at - make_interval(secs => $2) and e.at > q.at - make_interval(days => $3)
           )
       )`,
    [contactId, GREETING_SECONDS, GREETING_QUIET_DAYS],
  );
}

/** Stores what the assistant or a founder sent from here. The provider's own report of it may have come first. */
export async function saveSent(contactId: number, message: { author: "bot" | "founder"; body: string; wamid?: string; error?: string; userId?: number; kind?: string; link?: string }): Promise<void> {
  await sql(
    `insert into wa_messages (contact_id, wamid, author, origin, body, status, error, user_id, kind, link) values ($1, $2, $3, 'api', $4, $5, $6, $7, $8, $9)
     on conflict (wamid) do update set author = excluded.author, body = excluded.body, user_id = excluded.user_id`,
    [contactId, message.wamid ?? null, message.author, message.body, message.wamid ? "sent" : "failed", message.error ?? null, message.userId ?? null, message.kind ?? "text", message.link ?? ""],
  );
  await sql(`update wa_contacts set last_at = now() where id = $1`, [contactId]);
}

/** Moves a message forward: sent, delivered, read. A late "delivered" never replaces "read". */
export async function saveStatus(wamid: string, status: WaStatus, error = ""): Promise<void> {
  await sql(
    `update wa_messages set status = $2, error = coalesce(nullif($3, ''), error)
     where wamid = $1 and author <> 'customer'
       and array_position(array['sent','delivered','read','failed'], $2::text) > coalesce(array_position(array['sent','delivered','read','failed'], status), 0)`,
    [wamid, status, error],
  );
}

/** Lets exactly one server answer a message, also when the provider calls twice. */
export async function claimAnswer(contactId: number, messageId: number): Promise<boolean> {
  return (await sql(`update wa_contacts set answered_id = $2 where id = $1 and answered_id < $2 returning id`, [contactId, messageId])).length > 0;
}

export async function setNeedsHuman(contactId: number, value: boolean): Promise<void> {
  await sql(`update wa_contacts set needs_human = $2, handled_at = case when $2 then handled_at else now() end where id = $1`, [contactId, value]);
}

/** Turning the assistant back on also ends the pause that a founder's own answer started. */
export async function setChatBot(contactId: number, on: boolean): Promise<void> {
  await sql(`update wa_contacts set bot = $2, resumed_at = case when $2 then now() else resumed_at end where id = $1`, [contactId, on]);
}

export async function deleteChat(contactId: number): Promise<void> {
  await sql(`delete from wa_contacts where id = $1`, [contactId]);
}

/** Removes one message that its writer took back. */
export async function deleteMessage(wamid: string): Promise<void> {
  await sql(`delete from wa_messages where wamid = $1`, [wamid]);
}

/* ---------- Instagram: who someone is, and what was said before ---------- */

export type PastMessage = { id: string; at: Date; mine: boolean; body: string };

/** Instagram people without a username yet. Webhook calls carry only an id, so the rest is looked up. */
export async function strangers(limit = 5): Promise<WaChat[]> {
  return (await sql(`${CHAT} where c.channel = 'instagram' and c.handle = '' and c.last_at > now() - interval '1 day' order by c.last_at desc limit $1`, [limit])).map(toChat);
}

export async function setIdentity(contactId: number, { name, handle }: { name: string; handle: string }): Promise<void> {
  await sql(`update wa_contacts set name = coalesce(nullif($2, ''), name), handle = coalesce(nullif($3, ''), handle) where id = $1`, [contactId, name.slice(0, 120), handle.slice(0, 60)]);
}

/**
 * Stores what was said before the webhook existed, so the assistant knows the conversation and stays
 * out of one a founder is in. Only messages older than everything stored here are taken.
 */
export async function saveHistory(contactId: number, messages: PastMessage[]): Promise<void> {
  const oldest = iso((await sql(`select min(at) as at from wa_messages where contact_id = $1`, [contactId]))[0]?.at);
  // The history gives whole seconds and the webhook milliseconds, hence the margin of one second.
  const before = oldest ? Date.parse(oldest) - 1000 : Infinity;
  const older = messages.filter((message) => message.at.getTime() < before);
  if (!older.length) return;
  // One query for all of them: the person is waiting for an answer meanwhile.
  await sql(
    `insert into wa_messages (contact_id, wamid, at, author, origin, kind, body, status)
     select $1, h.id, h.at, case when h.mine then 'founder' else 'customer' end, 'app', case when h.body = '' then 'other' else 'text' end, h.body, case when h.mine then 'sent' end
     from jsonb_to_recordset($2::jsonb) as h(id text, at timestamptz, mine boolean, body text)
     on conflict (wamid) do nothing`,
    [contactId, JSON.stringify(older.map((message) => ({ ...message, body: message.body.slice(0, 4000).replaceAll("\0", "") })))],
  );
  await markGreetings(contactId);
}

/* ---------- the switch for every chat ---------- */

const SWITCH: Record<Channel, string> = { whatsapp: "wa_bot", instagram: "ig_bot" };

export async function botEnabled(channel: Channel = "whatsapp"): Promise<boolean> {
  return (await sql(`select value from meta where key = $1`, [SWITCH[channel]]))[0]?.value !== "off";
}

export async function setBotEnabled(on: boolean, channel: Channel = "whatsapp"): Promise<void> {
  await sql(`insert into meta (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [SWITCH[channel], on ? "on" : "off"]);
}

/* ---------- reading ---------- */

const CHAT = `
  select c.*, m.body as last_body, m.kind as last_kind, m.author as last_author, f.at as founder_at
  from wa_contacts c
  left join lateral (select body, kind, author from wa_messages where contact_id = c.id order by at desc, id desc limit 1) m on true
  left join lateral (select max(at) as at from wa_messages where contact_id = c.id and author = 'founder' and kind not in ${PASSED_ON}) f on true`;

function toChat(row: Row): WaChat {
  const founderAt = iso(row.founder_at);
  const resumedAt = iso(row.resumed_at);
  const until = founderAt && (!resumedAt || founderAt > resumedAt) ? new Date(Date.parse(founderAt) + PAUSE_DAYS * 24 * 3600_000).toISOString() : null;
  return {
    id: Number(row.id),
    channel: row.channel === "instagram" ? "instagram" : "whatsapp",
    phone: str(row.phone),
    waId: str(row.wa_id),
    name: str(row.name),
    handle: str(row.handle),
    lastAt: iso(row.last_at)!,
    lastInAt: iso(row.last_in_at),
    lastBody: str(row.last_body),
    lastKind: str(row.last_kind) || "text",
    lastAuthor: (row.last_author as WaAuthor) ?? null,
    bot: row.bot === true,
    pausedUntil: until && until > new Date().toISOString() ? until : null,
    needsHuman: row.needs_human === true,
    handledAt: iso(row.handled_at),
    founderAt,
  };
}

/** The latest chats, of one channel or of both. */
export async function listChats(limit = 200, channel: Channel | null = null): Promise<WaChat[]> {
  return (await sql(`${CHAT} where $2::text is null or c.channel = $2 order by c.last_at desc limit $1`, [limit, channel])).map(toChat);
}

export async function chatById(id: number): Promise<WaChat | null> {
  const [row] = await sql(`${CHAT} where c.id = $1`, [id]);
  return row ? toChat(row) : null;
}

export async function chatMessages(contactId: number, limit = 200): Promise<WaMessage[]> {
  const rows = await sql(`select * from (select * from wa_messages where contact_id = $1 order by at desc, id desc limit $2) latest order by at, id`, [contactId, limit]);
  return rows.map((row) => ({
    id: Number(row.id),
    at: iso(row.at)!,
    author: row.author as WaAuthor,
    origin: str(row.origin),
    kind: str(row.kind),
    body: str(row.body),
    status: (row.status as WaStatus) ?? null,
    error: str(row.error),
    link: str(row.link),
  }));
}

/** Whether the assistant answers in this chat right now. */
export function botActive(chat: WaChat, enabled: boolean): boolean {
  return enabled && chat.bot && !chat.pausedUntil;
}

/** The assistant answers within seconds. After this long without an answer something went wrong. */
const OVERDUE_MS = 3 * 60_000;

/** A chat that waits for a founder: the assistant asked for one, or the customer spoke last and got no answer. */
export function isWaiting(chat: WaChat, enabled: boolean, now = Date.now()): boolean {
  // Someone who only commented has written no message, but can still need a founder.
  const last = chat.lastInAt ?? (chat.needsHuman ? chat.lastAt : null);
  if (!last || (chat.handledAt && chat.handledAt >= last)) return false;
  if (chat.needsHuman) return true;
  if (chat.lastKind === "comment") return false;
  if (chat.lastAuthor !== "customer" && chat.lastAuthor !== "auto") return false;
  return !botActive(chat, enabled) || (chat.lastKind !== "sticker" && now - Date.parse(last) > OVERDUE_MS);
}

export function windowOpen(chat: WaChat, now = Date.now()): boolean {
  return Boolean(chat.lastInAt) && now - Date.parse(chat.lastInAt!) < REPLY_WINDOW_MS;
}

export async function waitingCount(channel: Channel = "whatsapp"): Promise<number> {
  const [chats, enabled] = await Promise.all([listChats(200, channel), botEnabled(channel)]);
  return chats.filter((chat) => isWaiting(chat, enabled)).length;
}

/** This calendar month, Jakarta time: what WhatsApp and the provider count towards their free allowance. */
export async function monthUsage(channel: Channel = "whatsapp"): Promise<{ replies: number; messages: number; chats: number }> {
  const [row] = await sql(
    `select count(*) filter (where origin = 'api' and author <> 'customer' and status is distinct from 'failed') as replies,
            count(*) as messages, count(distinct contact_id) as chats
     from wa_messages join wa_contacts c on c.id = contact_id and c.channel = $1
     where at >= date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'`,
    [channel],
  );
  return { replies: Number(row!.replies), messages: Number(row!.messages), chats: Number(row!.chats) };
}

/** How many answers the assistant gave in this chat in the last hour. */
export async function recentBotReplies(contactId: number): Promise<number> {
  const [row] = await sql(`select count(*) as n from wa_messages where contact_id = $1 and author = 'bot' and at > now() - interval '1 hour'`, [contactId]);
  return Number(row!.n);
}
