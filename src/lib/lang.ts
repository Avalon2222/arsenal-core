import { lang as rootLang } from "next/root-params";
import { DEFAULT_LANG, isLang } from "./i18n";
import type { Lang } from "./i18n";

/** The language of the page being rendered, for Server Components. */
export async function getLang(): Promise<Lang> {
  const value = await rootLang();
  return isLang(value) ? value : DEFAULT_LANG;
}
