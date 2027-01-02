import { sql } from "../db/index.ts";
import { cheapestFor, quote } from "../../content/pricing.ts";
import type { BriefInput } from "../brief.ts";
import { cookieFrom, parseSettings, PRIVACY_COOKIE } from "../privacy.ts";
import { browserOf, clientIp, deviceOf, isBot, newSalt, normalizePath, osOf, pathCounts, referrerHost, sourceOf, visitorHash } from "./visitor.ts";
import type { ViewInput } from "./visitor.ts";

/** Writes to the statistics tables. Every function swallows nothing: callers decide how loud a failure is. */

const salts = new Map<string, string>();

/** Today's salt (UTC day), created on first use and remembered by this process. Old salts are dropped. */
export async function saltForToday(now = new Date()): Promise<string> {
  const day = now.toISOString().slice(0, 10);
  const known = salts.get(day);
  if (known) return known;
  await sql(`insert into salts (day, salt) values ($1, $2) on conflict (day) do nothing`, [day, newSalt()]);
  const rows = await sql(`select salt from salts where day = $1`, [day]);
  const salt = String(rows[0]!.salt);
  salts.clear();
  salts.set(day, salt);
  void sql(`delete from salts where day < $1::date - 2`, [day]).catch(() => undefined);
  return salt;
}

export type Visitor = { id: string; ip: string; userAgent: string; country: string; city: string; host: string };

/** Reads who is asking from the request headers. Null for crawlers and for people who asked not to be tracked, in their browser or in the cookie settings. */
export async function visitorFrom(headers: Headers): Promise<Visitor | null> {
  const userAgent = headers.get("user-agent") || "";
  if (isBot(userAgent)) return null;
  if (headers.get("sec-gpc") === "1" || headers.get("dnt") === "1") return null;
  if (!parseSettings(cookieFrom(headers.get("cookie"), PRIVACY_COOKIE)).statistics) return null;
  const ip = clientIp(headers);
  const id = visitorHash(ip, userAgent, await saltForToday());
  const decode = (value: string | null) => {
    try {
      return decodeURIComponent(value || "").slice(0, 80);
    } catch {
      return "";
    }
  };
  return {
    id,
    ip,
    userAgent,
    country: (headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2),
    city: decode(headers.get("x-vercel-ip-city")),
    host: (headers.get("x-forwarded-host") || headers.get("host") || "").split(",")[0]!.trim(),
  };
}

export async function recordView(visitor: Visitor, clientId: string, input: ViewInput): Promise<boolean> {
  const path = normalizePath(input.path);
  if (!pathCounts(input.path)) return false;
  const host = referrerHost(input.referrer || "", visitor.host);
  await sql(
    `insert into pageviews (client_id, visitor, path, lang, referrer, source, medium, campaign, country, city, device, browser, os, width)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     on conflict (client_id) do nothing`,
    [
      clientId,
      visitor.id,
      path,
      input.lang,
      host || null,
      sourceOf({ utmSource: input.utmSource, host }),
      input.utmMedium?.slice(0, 60) || null,
      input.utmCampaign?.slice(0, 80) || null,
      visitor.country || null,
      visitor.city || null,
      deviceOf(visitor.userAgent, input.width),
      browserOf(visitor.userAgent),
      osOf(visitor.userAgent),
      input.width && input.width > 0 && input.width < 10000 ? Math.round(input.width) : null,
    ],
  );
  return true;
}

/** How long the page stayed open and how far it was scrolled, sent when the visitor leaves. */
export async function recordLeave(visitor: Visitor, clientId: string, duration: number, scroll: number): Promise<void> {
  const seconds = Math.max(0, Math.min(3 * 60 * 60, Math.round(duration)));
  const depth = Math.max(0, Math.min(100, Math.round(scroll)));
  await sql(`update pageviews set duration = greatest(coalesce(duration, 0), $3), scroll = greatest(coalesce(scroll, 0), $4) where client_id = $1 and visitor = $2`, [clientId, visitor.id, seconds, depth]);
}

export const EVENT_NAMES = ["chat_open", "chat_message", "search", "search_empty", "brief_start", "brief_step", "brief_built", "brief_sent", "contact_view", "cta", "demo_click", "outbound", "lang_switch", "package_click", "service_click"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export function isEventName(value: unknown): value is EventName {
  return typeof value === "string" && (EVENT_NAMES as readonly string[]).includes(value);
}

export async function recordEvent(visitor: Visitor, name: EventName, path: string, label?: string, meta?: Record<string, unknown>): Promise<void> {
  await sql(`insert into events (visitor, path, name, label, meta) values ($1, $2, $3, $4, $5)`, [
    visitor.id,
    normalizePath(path).slice(0, 200),
    name,
    label ? String(label).slice(0, 200) : null,
    meta ? JSON.stringify(meta).slice(0, 2000) : null,
  ]);
}

/** Stores a brief, or marks an already stored one as delivered by email. `owner` says whose account it belongs to and which legal version was accepted. */
export async function recordBrief(
  visitor: Visitor | null,
  clientId: string,
  brief: BriefInput,
  delivered: boolean | null,
  path: string,
  owner: { userId?: number | null; consent?: string | null } = {},
): Promise<number> {
  // Stored the way the price list would sell it: the package that holds these services, when one costs no more.
  const selection = brief.selection ? cheapestFor(brief.selection) : null;
  const estimate = selection ? quote(selection, brief.currency) : null;
  const rows = await sql(
    `insert into briefs (client_id, visitor, name, business, reach, services, pack, timeline, details, lang, country, source, path, delivered, user_id, consent_version, selection, estimate, intake)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
     on conflict (client_id) do update set delivered = coalesce(excluded.delivered, briefs.delivered), updated_at = now()
     returning id`,
    [
      clientId,
      visitor?.id ?? null,
      brief.name,
      brief.business || null,
      brief.reach,
      brief.services,
      brief.pack || null,
      brief.timeline || null,
      brief.details,
      brief.lang,
      visitor?.country || null,
      visitor ? await lastSource(visitor.id) : null,
      normalizePath(path).slice(0, 200),
      delivered,
      owner.userId ?? null,
      owner.consent ?? null,
      selection ? JSON.stringify(selection) : null,
      estimate ? JSON.stringify(estimate) : null,
      brief.intake ? JSON.stringify(brief.intake) : null,
    ],
  );
  return Number(rows[0]!.id);
}

/** Notes whether the email of a stored brief went through. False when there is no such brief. */
export async function markDelivered(clientId: string, delivered: boolean): Promise<boolean> {
  return (await sql(`update briefs set delivered = $2 where client_id = $1 and at > now() - interval '1 hour' returning id`, [clientId, delivered])).length > 0;
}

/** Where the visitor entered the site today, so a brief can be credited to Instagram, Google and so on. */
async function lastSource(visitorId: string): Promise<string | null> {
  const rows = await sql(`select source from pageviews where visitor = $1 order by at asc, id asc limit 1`, [visitorId]);
  return rows[0] ? String(rows[0].source) : null;
}

export async function recordChat(
  visitor: Visitor | null,
  input: { conversation: string; lang: string; question: string; reply: string; mode: string; ms: number; userId?: number | null },
): Promise<void> {
  await sql(`insert into chat_messages (visitor, conversation, lang, question, reply, mode, ms, user_id) values ($1, $2, $3, $4, $5, $6, $7, $8)`, [
    visitor?.id ?? null,
    input.conversation.slice(0, 40),
    input.lang,
    input.question.slice(0, 800),
    input.reply.slice(0, 2000),
    input.mode,
    Math.round(input.ms),
    input.userId ?? null,
  ]);
}
