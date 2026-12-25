import { createHash, randomBytes } from "node:crypto";

/**
 * Who is visiting, without cookies. The IP address and browser string are mixed with a
 * salt that changes every day and hashed, so one person is counted once per day and the
 * code cannot be turned back into an address. Nothing identifying is stored.
 */

export type Device = "phone" | "tablet" | "desktop";

/** A short code for one visitor on one day. `salt` is that day's random salt. */
export function visitorHash(ip: string, userAgent: string, salt: string): string {
  return createHash("sha256").update(`${salt}|${ip}|${userAgent}`).digest("base64url").slice(0, 20);
}

export function newSalt(): string {
  return randomBytes(16).toString("base64url");
}

/** The visitor's address as Vercel passes it: the first entry of X-Forwarded-For. */
export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || headers.get("x-real-ip") || "0.0.0.0";
}

const BOT = /bot|crawl|spider|slurp|fetch|headless|lighthouse|pingdom|monitor|preview|curl|wget|python-requests|httpclient|facebookexternalhit|whatsapp|telegrambot|discordbot|linkedinbot|twitterbot|vercel-screenshot|google-inspectiontool|chrome-lighthouse|phantomjs|selenium|playwright|puppeteer/i;

/** Crawlers, link previews and test browsers are not visitors. */
export function isBot(userAgent: string): boolean {
  return !userAgent || BOT.test(userAgent);
}

/** phone, tablet or desktop, from the browser string and the screen width when known. */
export function deviceOf(userAgent: string, width?: number): Device {
  if (/ipad|tablet|playbook|silk|kindle/i.test(userAgent) || (/android/i.test(userAgent) && !/mobile/i.test(userAgent))) return "tablet";
  if (/mobi|iphone|ipod|android|phone|opera mini|iemobile/i.test(userAgent)) return "phone";
  if (width && width < 600) return "phone";
  if (width && width < 900) return "tablet";
  return "desktop";
}

export function browserOf(userAgent: string): string {
  const ua = userAgent;
  if (/edg(e|a|ios)?\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
  if (/instagram/i.test(ua)) return "Instagram";
  if (/fban|fbav/i.test(ua)) return "Facebook";
  if (/tiktok|bytedance|musical_ly/i.test(ua)) return "TikTok";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/crios|chrome|chromium/i.test(ua)) return "Chrome";
  if (/safari/i.test(ua) && /apple/i.test(ua)) return "Safari";
  return "Other";
}

export function osOf(userAgent: string): string {
  const ua = userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os|macintosh/i.test(ua)) return "macOS";
  if (/cros/i.test(ua)) return "ChromeOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

const KNOWN: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yahoo\./, "Yahoo"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$|^m\.facebook\.com$/, "Facebook"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"],
  [/^t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, "X"],
  [/(^|\.)whatsapp\.com$|^wa\.me$/, "WhatsApp"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/(^|\.)threads\.net$|(^|\.)threads\.com$/, "Threads"],
  [/(^|\.)telegram\.org$|^t\.me$/, "Telegram"],
  [/(^|\.)github\.com$/, "GitHub"],
  [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
];

/** Short names people put in links: ?utm_source=ig */
const ALIASES: Record<string, string> = { ig: "Instagram", insta: "Instagram", fb: "Facebook", tt: "TikTok", wa: "WhatsApp", li: "LinkedIn", yt: "YouTube", tg: "Telegram", gmb: "Google Business", gbp: "Google Business", gmaps: "Google Maps", maps: "Google Maps" };

/** The host of the page the visitor came from, or empty for the site itself and for missing referrers. */
export function referrerHost(referrer: string, ownHost: string): string {
  if (!referrer) return "";
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    const own = ownHost.toLowerCase().replace(/^www\./, "");
    if (host === own || host.endsWith(`.${own}`)) return "";
    return host;
  } catch {
    return "";
  }
}

/**
 * Where a visit came from, in words a person uses: the campaign source when the link
 * carried one (utm_source, ref), the name of a known site otherwise, "Direct" without a referrer.
 */
export function sourceOf({ utmSource, host }: { utmSource?: string; host: string }): string {
  const named = (utmSource || "").trim().slice(0, 60);
  if (named) {
    const short = ALIASES[named.toLowerCase()];
    if (short) return short;
    const match = KNOWN.find(([pattern]) => pattern.test(`${named.toLowerCase()}.com`));
    return match ? match[1] : named.charAt(0).toUpperCase() + named.slice(1);
  }
  if (!host) return "Direct";
  const match = KNOWN.find(([pattern]) => pattern.test(host));
  return match ? match[1] : host;
}

export type ViewInput = {
  path: string;
  lang: "en" | "id";
  referrer?: string;
  width?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

/** Reads the search part of an address into the few UTM fields the dashboard shows. */
export function utmOf(search: string): { utmSource?: string; utmMedium?: string; utmCampaign?: string } {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const pick = (...names: string[]) => names.map((name) => params.get(name)?.trim()).find(Boolean) || undefined;
  return { utmSource: pick("utm_source", "ref", "source"), utmMedium: pick("utm_medium"), utmCampaign: pick("utm_campaign") };
}

/** Paths the dashboard should never count: its own pages, the account pages and odd requests. */
export function pathCounts(path: string): boolean {
  const bare = path.replace(/^\/(en|id)(?=\/|$)/, "") || "/";
  if (/^\/(admin|account|login|register|logout)(\/|$)/.test(bare)) return false;
  return /^\/[\w\-./%]*$/.test(path) && path.length <= 200;
}

/** A clean path for storage: no query, no hash, no language prefix, no trailing slash. */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  return clean.replace(/^\/(en|id)(?=\/|$)/, "") || "/";
}
