import { SITE_URL } from "../../content/site.ts";
import { localize } from "../i18n.ts";
import type { Lang } from "../i18n.ts";

/** The last line of an answer that a founder has to follow up. The customer never sees it. */
export const HANDOVER = "[HANDOVER]";

const PATHS = /(^|[\s(])(\/(?:#contact|(?:build|pricing|work|profile|privacy|terms|intellectual-property)\b|services\/[a-z-]+)(?:\?[\w=&-]+)?)/g;

/**
 * Turns an answer written in Markdown into what WhatsApp shows: *bold*, plain bullets and
 * full addresses, in the language of the answer.
 */
export function toWhatsApp(markdown: string, lang: Lang): string {
  const full = (path: string) => (path.startsWith("/") ? `${SITE_URL}${path}` : path);
  const site = SITE_URL.replace(/[.]/g, "\\.");
  return markdown
    .replaceAll(HANDOVER, "")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
      const url = full(href.replace(/^mailto:/, ""));
      return label === url || url.endsWith(`//${label}`) ? url : `${label}: ${url}`;
    })
    .replace(PATHS, (_, before: string, path: string) => `${before}${SITE_URL}${path}`)
    .replace(new RegExp(`${site}(/[^\\s),]*)?`, "g"), (_, path = "") => {
      const trail = /[.!?;:]+$/.exec(path)?.[0] ?? "";
      const clean = trail ? path.slice(0, -trail.length) : path;
      return `${SITE_URL}${/^\/id(\/|$)/.test(clean) ? clean : clean || lang === "id" ? localize(lang, clean || "/") : ""}${trail}`;
    })
    .replace(/\*\*(.+?)\*\*/g, "*$1*")
    .replace(/~~(.+?)~~/g, "~$1~")
    .replace(/^#{1,6}\s+(.+)$/gm, "*$1*")
    .replace(/^\s*[*•]\s+/gm, "- ")
    .replace(/\s+—\s+/g, ", ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 4000);
}
