/**
 * Two languages: English at the plain paths (/pricing) and Indonesian under /id (/id/pricing).
 * Safe to import from both server and client code.
 */
export const LANGS = ["en", "id"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}

/** "/pricing" becomes "/id/pricing" in Indonesian. Query strings and #hashes are kept. */
export function localize(lang: Lang, path: string): string {
  if (lang === DEFAULT_LANG || !path.startsWith("/")) return path;
  if (path === "/") return "/id";
  if (path.startsWith("/?") || path.startsWith("/#")) return `/id${path.slice(1)}`;
  return `/id${path}`;
}

/** The path without its language prefix: "/id/pricing" becomes "/pricing". */
export function stripLang(pathname: string): string {
  if (pathname === "/id" || pathname === "/en") return "/";
  if (pathname.startsWith("/id/") || pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname;
}

/** Which language a visible URL path is in. */
export function langOfPath(pathname: string): Lang {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

export const htmlLang: Record<Lang, string> = { en: "en", id: "id" };
export const ogLocale: Record<Lang, string> = { en: "en_US", id: "id_ID" };
