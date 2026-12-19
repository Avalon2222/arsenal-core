"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { DEFAULT_LANG, localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** The page language, for Client Components. */
export function useLang(): Lang {
  return useContext(LangContext);
}

/** Turns a site path into the same page in the current language. */
export function useLocalize(): (path: string) => string {
  const lang = useLang();
  return (path: string) => localize(lang, path);
}
