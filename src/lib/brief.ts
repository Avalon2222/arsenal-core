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

import { contentTitle, isCurrency, pricingFor, quote, quoteTotals, readSelection, selectionLines, selectionTitle } from "../content/pricing.ts";
import type { Currency, Selection } from "../content/pricing.ts";
import { hasAnswers, intakeLines, intakeSections, readIntake } from "./intake.ts";
import type { Intake } from "./intake.ts";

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
export function briefRequests(brief: BriefInput, companyName: string, keys = web3formsKeys(), extra: BriefExtra = {}): BriefRequest[] {
  const { _subject, _replyto, ...rest } = briefFields(brief, companyName, extra);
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
  /** The answers of the longer form: business, per-service details, brand, budget. Absent on briefs from the short form. */
  intake?: Intake | null;
};

/** What travels beside a brief without being part of it. */
export type BriefExtra = { /** The reference shown to the visitor after sending. */ code?: string; /** Where the studio opens the brief and its files. */ dashboard?: string };

/** "9f3a7c21b0…" → "AS-9F3A7C": short enough to say on the phone, and it tells nobody how many briefs came before. */
export function briefCode(clientId: string): string {
  const letters = clientId.replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase();
  return letters ? `AS-${letters}` : "";
}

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
    intake: readIntake(raw.intake),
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
export function briefFields(brief: BriefInput, companyName: string, extra: BriefExtra = {}): Record<string, string> {
  const fields: Record<string, string> = {
    _subject: `${companyName}: new project brief from ${brief.name}${brief.business ? ` (${brief.business})` : ""}`,
    ...(extra.code ? { Reference: extra.code } : {}),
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
  // The longer form: one row per part of the brief, read in the visitor's language.
  const usd = brief.currency === "USD";
  for (const section of intakeSections(brief.intake, brief.lang, usd)) {
    fields[section.title] = section.rows.map((row) => `${row.label}: ${row.value}`).join("\n");
  }
  if (brief.intake?.files) fields.Files = `${brief.intake.files} attached${extra.dashboard ? `, open them at ${extra.dashboard}` : " (in the dashboard)"}`;
  return fields;
}

const TEXT = {
  en: { briefFor: "Project brief for", ref: "Reference", name: "Name", business: "Business", reach: "Reach me at", services: "Services", pack: "Package", estimate: "Estimate", timeline: "Timeline", need: "What I need:", unsure: "Not sure yet", files: "Files attached" },
  id: { briefFor: "Brief proyek untuk", ref: "Kode", name: "Nama", business: "Bisnis", reach: "Hubungi saya di", services: "Layanan", pack: "Paket", estimate: "Perkiraan", timeline: "Waktu", need: "Yang saya butuhkan:", unsure: "Belum yakin", files: "File terlampir" },
};

/** The whole brief as text, in the visitor's language: what they can copy, or send through their own email or WhatsApp. */
export function briefText(brief: BriefInput, companyName: string, extra: BriefExtra = {}): string {
  const t = TEXT[brief.lang];
  const p = pricingFor(brief.lang);
  const facts = [
    extra.code ? `${t.ref}: ${extra.code}` : "",
    `${t.name}: ${brief.name}`,
    brief.business ? `${t.business}: ${brief.business}` : "",
    `${t.reach}: ${brief.reach}`,
    `${t.services}: ${brief.services.length ? brief.services.join(", ") : t.unsure}`,
    brief.selection ? `${t.pack}: ${selectionTitle(brief.selection, brief.lang)}` : brief.pack ? `${t.pack}: ${brief.pack}` : "",
    // AI Content and care are only priced when they were chosen in the package builder.
    brief.selection && contentTitle(brief.selection, brief.lang) ? `${p.summary.video}: ${contentTitle(brief.selection, brief.lang)}` : "",
    brief.selection && brief.selection.care !== "payg" ? `${p.summary.care}: ${p.care[brief.selection.care].name}` : "",
    brief.selection ? `${t.estimate}: ${quoteTotals(quote(brief.selection, brief.currency), brief.lang)}` : "",
    brief.timeline ? `${t.timeline}: ${brief.timeline}` : "",
  ].filter(Boolean);
  const more = hasAnswers(brief.intake) ? intakeLines(brief.intake, brief.lang, brief.currency === "USD") : [];
  const files = brief.intake?.files ? ["", `${t.files}: ${brief.intake.files}`] : [];
  return [`${t.briefFor} ${companyName}`, "", ...facts, "", t.need, brief.details, ...more, ...files].join("\n");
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
