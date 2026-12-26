import { ipFor } from "./ip.ts";
import { privacyFor } from "./privacy.ts";
import { termsFor } from "./terms.ts";
import type { LegalDoc, LegalLang } from "./types.ts";

export type LegalKey = "privacy" | "terms" | "ip";

/** The three legal pages, in the order of the tabs and the footer, with the day each first went online. */
export const LEGAL_PAGES: { key: LegalKey; path: string; firstPublished: string }[] = [
  { key: "privacy", path: "/privacy", firstPublished: "2026-12-23" },
  { key: "terms", path: "/terms", firstPublished: "2026-12-26" },
  { key: "ip", path: "/intellectual-property", firstPublished: "2026-12-26" },
];

/**
 * ISO date of the current legal texts. It is shown on every legal page and stored with each
 * account and brief as the version that was accepted, so raise it whenever the meaning of a
 * text changes. Members are then asked to accept again on their account page.
 */
export const LEGAL_VERSION = "2026-12-26";

export function legalDoc(key: LegalKey, lang: LegalLang): LegalDoc {
  if (key === "terms") return termsFor(lang);
  if (key === "ip") return ipFor(lang);
  return privacyFor(lang);
}
