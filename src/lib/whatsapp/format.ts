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

/** The same answer for Instagram, which shows no formatting. A struck-through old price would read as the price, so it goes. */
export function toInstagram(markdown: string, lang: Lang): string {
  return toWhatsApp(markdown, lang)
    // Without the struck-through price there is no "crossed-out figure" to explain either.
    .replace(/(angka yang dicoret adalah harga normal|the crossed-out figure is the regular price),[^;.]*?(?:;|\bdan|\band) (the launch price|harga launching)/gi, (_, start: string, price: string) => (/^[AT]/.test(start) ? price[0]!.toUpperCase() + price.slice(1) : price))
    .replace(/(?<![\p{L}\p{N}])~[^~\n]+~(?![\p{L}\p{N}])[ \t]*/gu, "")
    .replace(/(?<![\p{L}\p{N}])\*([^*\n]+)\*(?![\p{L}\p{N}])/gu, "$1")
    .trim();
}

/** Cuts a text into parts of at most `max` UTF-8 bytes, between paragraphs, lines or words where possible. */
export function splitBytes(body: string, max: number): string[] {
  const size = (value: string) => Buffer.byteLength(value, "utf8");
  const parts: string[] = [];
  let rest = body.trim();
  while (size(rest) > max) {
    let head = "";
    for (const char of rest) {
      if (size(head) + size(char) > max) break;
      head += char;
    }
    // The next character may be the very space or line break to cut at.
    const reach = rest.slice(0, head.length + 1);
    const cut = ["\n\n", "\n", " "].map((mark) => reach.lastIndexOf(mark)).find((at) => at > head.length / 3) ?? head.length;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return rest ? [...parts, rest] : parts;
}
