import type { Lang } from "./i18n";

const locale = (lang: Lang) => (lang === "id" ? "id-ID" : "en-GB");

/** 1284 → "1,284" or "1.284"; large numbers stay readable with a suffix. */
export function formatNumber(value: number, lang: Lang, compact = false): string {
  if (compact && Math.abs(value) >= 10_000) return new Intl.NumberFormat(locale(lang), { notation: "compact", maximumFractionDigits: 1 }).format(value);
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 1 }).format(value);
}

/** 95 seconds → "1m 35s" (en) / "1 mnt 35 dtk" (id). */
export function formatDuration(seconds: number, lang: Lang): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  if (lang === "id") return m ? `${m} mnt ${rest} dtk` : `${rest} dtk`;
  return m ? `${m}m ${rest}s` : `${rest}s`;
}

export function formatPercent(value: number, lang: Lang): string {
  return `${new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 0 }).format(value)}%`;
}

/** The change between two numbers as "+12%" / "−8%"; null when there was nothing before. */
export function deltaPercent(now: number, before: number): number | null {
  if (!before) return now ? null : 0;
  return Math.round(((now - before) / before) * 100);
}

export function formatDateTime(value: string | Date, lang: Lang, style: "short" | "long" | "time" | "date" = "short"): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const options: Intl.DateTimeFormatOptions =
    style === "long"
      ? { dateStyle: "long", timeStyle: "short" }
      : style === "time"
        ? { timeStyle: "short" }
        : style === "date"
          ? { day: "numeric", month: "short" }
          : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };
  return new Intl.DateTimeFormat(locale(lang), { ...options, timeZone: "Asia/Jakarta" }).format(date);
}

/** "3 minutes ago" / "3 menit lalu", for the latest briefs and chats. */
export function timeAgo(value: string, lang: Lang, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(value).getTime());
  const minutes = Math.round(diff / 60_000);
  const rtf = new Intl.RelativeTimeFormat(locale(lang), { numeric: "auto" });
  if (minutes < 1) return lang === "id" ? "baru saja" : "just now";
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (days < 30) return rtf.format(-days, "day");
  return formatDateTime(value, lang, "date");
}

/** "ID" → "Indonesia", in the page language. */
export function countryName(code: string, lang: Lang): string {
  if (!code || code === "??") return lang === "id" ? "Tidak diketahui" : "Unknown";
  try {
    return new Intl.DisplayNames([locale(lang)], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

/** "ID" → 🇮🇩 */
export function flagOf(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65));
}
