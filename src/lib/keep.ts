/**
 * Everything the site keeps in the browser goes through here, so the switches in the cookie settings
 * hold everywhere. Safe to call when storage is blocked: then nothing is kept and nothing breaks.
 */
import { COOKIE_SECONDS, cookieFrom, formatSettings, LANG_COOKIE, parseSettings, PRIVACY_COOKIE } from "./privacy.ts";
import type { Setting, Settings } from "./privacy.ts";

/** Fired after a switch moves or the stored choices are deleted. */
export const KEEP_EVENT = "adfa:keep";
/** The copies of pages and their files, written by public/sw.js. */
const CACHE_PREFIX = "adfa-";

export function settings(): Settings {
  return parseSettings(typeof document === "undefined" ? "" : cookieFrom(document.cookie, PRIVACY_COOKIE));
}

function setCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${value}; Path=/; Max-Age=${value ? COOKIE_SECONDS : 0}; SameSite=Lax${secure}`;
  confirmCookies();
}

let confirming = 0;

/**
 * Safari drops a cookie written by a script after seven days, also one that says "do not count me".
 * So once the choices settle, the server is asked to set the same cookies again (see src/proxy.ts).
 */
function confirmCookies() {
  window.clearTimeout(confirming);
  confirming = window.setTimeout(() => {
    void fetch("/", { method: "HEAD", headers: { Accept: "text/html" }, redirect: "manual", keepalive: true }).catch(() => undefined);
  }, 800);
}

export function readKept(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Keeps a choice for the next visit, unless the visitor switched that off. */
export function keep(key: string, value: string) {
  if (!settings().choices) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage is full or blocked: the choice only lasts for this page */
  }
}

export function forget(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* nothing was stored */
  }
}

/** The server reads this one, to open the home page in the right language at once. */
export function keepLangCookie(lang: string) {
  if (settings().choices && cookieFrom(document.cookie, LANG_COOKIE) !== lang) setCookie(LANG_COOKIE, lang);
}

export function forgetChoices() {
  try {
    for (const key of Object.keys(window.localStorage)) if (key.startsWith("adfa.")) window.localStorage.removeItem(key);
  } catch {
    /* nothing was stored */
  }
  setCookie(LANG_COOKIE, "");
  window.dispatchEvent(new Event(KEEP_EVENT));
}

export async function forgetPages(): Promise<void> {
  if (!("caches" in window)) return;
  const names = await window.caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX)).map((name) => window.caches.delete(name)));
}

/** How many pages are kept on this device. */
export async function countPages(): Promise<number> {
  if (!("caches" in window)) return 0;
  const names = (await window.caches.keys()).filter((name) => name.startsWith(`${CACHE_PREFIX}pages`));
  const lists = await Promise.all(names.map(async (name) => (await window.caches.open(name)).keys()));
  return lists.reduce((sum, list) => sum + list.length, 0);
}

/** Moves one switch. Switching something off also deletes what it had kept. */
export async function setSetting(name: Setting, on: boolean): Promise<void> {
  setCookie(PRIVACY_COOKIE, formatSettings({ ...settings(), [name]: on }));
  if (name === "choices" && !on) forgetChoices();
  if (name === "pages" && !on) {
    const registration = await navigator.serviceWorker?.getRegistration("/").catch(() => undefined);
    await registration?.unregister();
    await forgetPages();
  }
  window.dispatchEvent(new Event(KEEP_EVENT));
}
