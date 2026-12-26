/**
 * Project briefs sent from the contact page. The visitor's browser sends the email through
 * Web3Forms, because the provider refuses requests from cloud servers such as Vercel functions,
 * and the studio's own database keeps a copy (see /api/brief), so a brief reaches the dashboard
 * even when every email fails.
 *
 * A Web3Forms key comes from https://web3forms.com and is public by design (it can only send to
 * its inbox). The free plan sends each form to one inbox, so NEXT_PUBLIC_WEB3FORMS_KEY may hold
 * several keys separated by commas, one form per inbox, and the brief goes to every one of them.
 * The addresses themselves never appear in the page. Without a key (preview builds) nothing is
 * emailed and the brief is only stored.
 */

import { isCurrency, quote, quoteTotals, readSelection, selectionLines, selectionTitle } from "../content/pricing.ts";
import type { Currency, Selection } from "../content/pricing.ts";

/** How long one inbox may take to answer before the brief counts as not delivered there. */
export const SEND_TIMEOUT_MS = 30_000;

export type BriefRequest = { url: string; body: Record<string, string> };

/**
 * Extra Web3Forms inboxes that get a copy of every brief, one form each (public keys, safe to
 * ship): the studio inbox and Alfarez's inbox. They only join when the main key is set, so
 * preview builds send no email.
 */
export const EXTRA_INBOX_KEYS = [
  "411b4bac-e9f3-4886-8b65-a5c135456d52", // studio inbox
  "f128922a-1f70-4d6a-a2bd-b16f92e066fd", // Alfarez
];

/** "key-a, key-b" plus the extra inboxes → ["key-a", "key-b", …], without blanks or repeats. */
export function web3formsKeys(value = process.env.NEXT_PUBLIC_WEB3FORMS_KEY, extra: readonly string[] = EXTRA_INBOX_KEYS): string[] {
  const main = (value ?? "").split(/[\s,;]+/).filter(Boolean);
  return main.length ? [...new Set([...main, ...extra])] : [];
}

/** One request per inbox. Empty when no key is set: the brief is then only stored in the database. */
export function briefRequests(brief: BriefInput, companyName: string, keys = web3formsKeys()): BriefRequest[] {
  const { _subject, _replyto, ...rest } = briefFields(brief, companyName);
  return keys.map((key) => ({
    url: "https://api.web3forms.com/submit",
    body: { access_key: key, subject: _subject!, from_name: `${companyName} website`, ...(_replyto ? { replyto: _replyto } : {}), ...rest },
  }));
}

export type BriefInput = {
  name: string;
  business: string;
  reach: string;
  services: string[];
  pack: string;
  timeline: string;
  details: string;
  lang: "en" | "id";
  /** The package put together in the builder, or the bundle ticked on the form. Null when none was chosen. */
  selection: Selection | null;
  /** The currency the prices were shown in. */
  currency: Currency;
};

const LIMITS = { name: 120, business: 160, reach: 160, service: 80, pack: 40, timeline: 80, details: 4000 };

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+$/g, "").slice(0, max).trim() : "";
}

/** Returns the cleaned brief, or null when it is incomplete or looks like a bot (the hidden `website` field is filled). */
export function readBrief(payload: unknown): BriefInput | null {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload as Record<string, unknown>;
  if (text(raw.website, 200)) return null;
  const brief: BriefInput = {
    name: text(raw.name, LIMITS.name),
    business: text(raw.business, LIMITS.business),
    reach: text(raw.reach, LIMITS.reach),
    services: (Array.isArray(raw.services) ? raw.services : []).slice(0, 8).map((item) => text(item, LIMITS.service)).filter(Boolean),
    pack: text(raw.pack, LIMITS.pack),
    timeline: text(raw.timeline, LIMITS.timeline),
    details: text(raw.details, LIMITS.details),
    lang: raw.lang === "id" ? "id" : "en",
    selection: readSelection(raw.selection),
    currency: isCurrency(raw.currency) ? raw.currency : "IDR",
  };
  if (!brief.name || !readReach(brief.reach) || brief.details.length < 10) return null;
  return brief;
}

/** A full address: something before the @, a domain with a dot, and an ending of at least two letters. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.\d]{2,}$/.test(value);
}

/** A phone or WhatsApp number as people type it: digits with spaces, dashes, dots, brackets or a leading plus, 9 to 15 digits in all. */
export function looksLikePhone(value: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 9 && digits <= 15;
}

export type Reach = { email: string; phone: string };

/**
 * Reads the "Email or WhatsApp number" field. People write one of them, or both with a comma,
 * a slash or "or" between. Null when any part is neither: a reply to "abc" reaches nobody.
 */
export function readReach(value: string): Reach | null {
  const parts = value
    .split(/\s*(?:[,;/|]|\s(?:atau|or|dan|and)\s)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  const reach: Reach = { email: "", phone: "" };
  for (const part of parts) {
    if (looksLikeEmail(part)) reach.email ||= part;
    else if (looksLikePhone(part)) reach.phone ||= part;
    else return null;
  }
  return reach.email || reach.phone ? reach : null;
}

/** "0812 3456 7890" → "6281234567890", the form wa.me wants. Empty when it is not a number. */
export function whatsappNumber(value: string): string {
  if (!looksLikePhone(value)) return "";
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits.startsWith("8") ? `62${digits}` : digits;
}

/** The brief as the rows of the email. `_subject` and `_replyto` are taken out by `briefRequests`. */
export function briefFields(brief: BriefInput, companyName: string): Record<string, string> {
  const fields: Record<string, string> = {
    _subject: `${companyName}: new project brief from ${brief.name}`,
    Name: brief.name,
    Business: brief.business || "-",
    Contact: brief.reach,
    Services: brief.services.join(", ") || "Not sure yet",
    Package: brief.selection ? selectionTitle(brief.selection, brief.lang) : brief.pack || "-",
    Timeline: brief.timeline || "-",
    Brief: brief.details,
    Language: brief.lang === "id" ? "Bahasa Indonesia" : "English",
  };
  if (brief.selection) {
    fields.Estimate = quoteTotals(quote(brief.selection, brief.currency), brief.lang);
    fields.Selection = selectionLines(brief.selection, brief.lang, brief.currency).join(" | ");
  }
  const reach = readReach(brief.reach);
  if (reach?.email) fields._replyto = reach.email;
  if (reach?.phone && whatsappNumber(reach.phone)) fields.WhatsApp = `https://wa.me/${whatsappNumber(reach.phone)}`;
  return fields;
}

const WINDOW_MS = 10 * 60 * 1000;
export const BRIEFS_PER_WINDOW = 5;
const sent = new Map<string, number[]>();

/** At most a few briefs per ten minutes from one open page. */
export function briefAllowed(key: string, now = Date.now()): boolean {
  if (sent.size > 2000) sent.clear();
  const recent = (sent.get(key) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= BRIEFS_PER_WINDOW) {
    sent.set(key, recent);
    return false;
  }
  recent.push(now);
  sent.set(key, recent);
  return true;
}
