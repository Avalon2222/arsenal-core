/**
 * What a visitor allows the site to keep, shared by the browser and the server. Everything is on by
 * default, because nothing here follows anyone around; the cookie only exists once something is off.
 */
export const PRIVACY_COOKIE = "adfa_privacy";
/** The language the visitor picked. Only an explicit pick sets it, never the language of a page. */
export const LANG_COOKIE = "adfa_lang";

/** 180 days. */
export const COOKIE_SECONDS = 180 * 24 * 60 * 60;

/** `choices`: language, currency, brief draft, recent searches. `pages`: copies of opened pages. `statistics`: counting the visit. */
export type Setting = "choices" | "pages" | "statistics";
export type Settings = Record<Setting, boolean>;

const SETTINGS: Setting[] = ["choices", "pages", "statistics"];

/** The cookie names what is off, for example "statistics.pages". */
export function parseSettings(value: string | undefined): Settings {
  const off = (value || "").split(".");
  return { choices: !off.includes("choices"), pages: !off.includes("pages"), statistics: !off.includes("statistics") };
}

/** Empty when everything is on: then there is nothing to remember. */
export function formatSettings(settings: Settings): string {
  return SETTINGS.filter((name) => !settings[name]).join(".");
}

/** One cookie out of a Cookie header or document.cookie. */
export function cookieFrom(header: string | null | undefined, name: string): string | undefined {
  for (const part of (header || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return undefined;
}
