/** Remembers the visitor's language choice: the first-visit picker shows once, and the home page opens in that language. */
import { isLang } from "./i18n.ts";
import { keep, keepLangCookie, readKept, settings } from "./keep.ts";

const CHOICE = "adfa.language";
const SEEN = "adfa.languageAsked";

export function rememberLang(lang: string) {
  keep(CHOICE, lang);
  keep(SEEN, "1");
  keepLangCookie(lang);
}

/** Visitors who chose before the cookie existed get it on their next visit. The server renews it from then on. */
export function renewLang() {
  const choice = readKept(CHOICE);
  if (isLang(choice)) keepLangCookie(choice);
}

export function markPickerSeen() {
  keep(SEEN, "1");
}

/** Someone who wants nothing remembered would meet the picker on every page, so they never see it. */
export function pickerNeeded(): boolean {
  return settings().choices && !readKept(CHOICE) && !readKept(SEEN);
}

export const keptLang = (): string | null => readKept(CHOICE);
