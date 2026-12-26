"use client";

import { useLang } from "../LangProvider";
import { legalInline } from "./inline";

/** One sentence with links to the legal pages, for forms and the assistant. */
export function LegalText({ text, newTab }: { text: string; newTab?: boolean }) {
  return <>{legalInline(text, useLang(), newTab)}</>;
}
