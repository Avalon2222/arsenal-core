/**
 * Project briefs sent from the contact page. The visitor's browser sends one email, because
 * both providers refuse requests from cloud servers such as Vercel functions.
 *
 * 1. Web3Forms (preferred: fast and reliable) when NEXT_PUBLIC_WEB3FORMS_KEY is set. A key
 *    comes from https://web3forms.com and is public by design (it can only send to its inbox).
 *    The free plan sends each form to one inbox, so the variable may hold several keys separated
 *    by commas, one form per inbox, and the brief goes to every one of them. The addresses
 *    themselves never appear in the page.
 * 2. FormSubmit otherwise (no key needed, already activated for the studio inbox, but slow).
 */

import { isCurrency, quote, quoteTotals, readSelection, selectionLines, selectionTitle } from "../content/pricing.ts";
import type { Currency, Selection } from "../content/pricing.ts";

/** FormSubmit can take close to a minute to answer. */
export const SEND_TIMEOUT_MS = 60_000;

export type BriefRequest = { url: string; body: Record<string, string> };

/**
 * Extra Web3Forms inboxes that get a copy of every brief, one form each (public keys, safe to
 * ship): the studio inbox and Alfarez's inbox. They only join when the main key is set, so
 * preview builds keep using FormSubmit.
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

/** One request per inbox. Empty when there is nowhere to send the brief. */
export function briefRequests(brief: BriefInput, companyName: string, email: string | undefined, keys = web3formsKeys()): BriefRequest[] {
  const fields = briefFields(brief, companyName);
  if (keys.length) {
    const { _subject, _replyto, _template, _captcha, ...rest } = fields;
    void _template;
    void _captcha;
    return keys.map((key) => ({
      url: "https://api.web3forms.com/submit",
      body: { access_key: key, subject: _subject!, from_name: `${companyName} website`, ...(_replyto ? { replyto: _replyto } : {}), ...rest },
    }));
  }
  return email ? [{ url: `https://formsubmit.co/ajax/${email}`, body: fields }] : [];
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
  if (!brief.name || !brief.reach || brief.details.length < 10) return null;
  return brief;
}

export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** The fields FormSubmit turns into an email table. */
export function briefFields(brief: BriefInput, companyName: string): Record<string, string> {
  const fields: Record<string, string> = {
    _subject: `${companyName}: new project brief from ${brief.name}`,
    _template: "table",
    _captcha: "false",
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
  if (looksLikeEmail(brief.reach)) fields._replyto = brief.reach;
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
