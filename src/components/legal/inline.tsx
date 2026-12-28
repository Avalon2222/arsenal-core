import { Link } from "../Link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

const MARKS = new RegExp(`(\\*\\*[^*]+\\*\\*|\\[[^\\]]+\\]\\([^)\\s]+\\)|${site.contact.email.replace(/[.]/g, "\\.")})`, "g");

/**
 * Turns the small amount of markup in the legal texts into elements: `**bold**`,
 * `[a link](/path)` and the studio's email address. See content/legal/types.ts.
 */
export function legalInline(text: string, lang: Lang, newTab = false): ReactNode[] {
  return text.split(MARKS).map((part, index) => {
    if (part.startsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part === site.contact.email) {
      return (
        <a key={index} href={`mailto:${part}`}>
          {part}
        </a>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (!link) return part;
    const [, label, href] = link as unknown as [string, string, string];
    if (!href.startsWith("/")) {
      return (
        <a key={index} href={href} target="_blank" rel="noopener">
          {label}
        </a>
      );
    }
    // Files in public/ have one address in every language.
    if (/\.[a-z]+$/.test(href)) {
      return (
        <a key={index} href={href} download>
          {label}
        </a>
      );
    }
    // A form keeps what was typed when the document opens in its own tab.
    return (
      <Link key={index} href={localize(lang, href)} {...(newTab ? { target: "_blank" } : {})}>
        {label}
      </Link>
    );
  });
}
