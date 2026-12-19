/**
 * Project briefs sent from the contact page. The visitor's browser sends one email, because
 * both providers refuse requests from cloud servers such as Vercel functions.
 *
 * 1. Web3Forms (preferred: fast and reliable) when NEXT_PUBLIC_WEB3FORMS_KEY is set. The key
 *    comes from https://web3forms.com and is public by design (it can only send to its inbox).
 * 2. FormSubmit otherwise (no key needed, already activated for the studio inbox, but slow).
 */

/** FormSubmit can take close to a minute to answer. */
export const SEND_TIMEOUT_MS = 60_000;

export type BriefRequest = { url: string; body: Record<string, string> };

export function briefRequest(brief: BriefInput, companyName: string, email: string | undefined, web3formsKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim()): BriefRequest | null {
  const fields = briefFields(brief, companyName);
  if (web3formsKey) {
    const { _subject, _replyto, _template, _captcha, ...rest } = fields;
    void _template;
    void _captcha;
    return {
      url: "https://api.web3forms.com/submit",
      body: { access_key: web3formsKey, subject: _subject!, from_name: `${companyName} website`, ...(_replyto ? { replyto: _replyto } : {}), ...rest },
    };
  }
  return email ? { url: `https://formsubmit.co/ajax/${email}`, body: fields } : null;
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
    Package: brief.pack || "-",
    Timeline: brief.timeline || "-",
    Brief: brief.details,
    Language: brief.lang === "id" ? "Bahasa Indonesia" : "English",
  };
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
