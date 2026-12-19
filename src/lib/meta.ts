import type { Metadata } from "next";
import { site } from "@/content/site";
import { localize, ogLocale } from "./i18n";
import type { Lang } from "./i18n";

const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}. ${site.tagline}` };

/** Shortens a description to what search results show, without cutting a word in half. */
export function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:]$/, "")}…`;
}

/** Both language versions of a page, for search engines. */
export function languageAlternates(path: string) {
  return { en: path, id: localize("id", path), "x-default": path };
}

/** Title, description, canonical URL and share card for one page. */
export function pageMeta({ title, description, path, lang = "en" }: { title: string; description: string; path: string; lang?: Lang }): Metadata {
  const summary = clip(description);
  const fullTitle = `${title} · ${site.name}`;
  const url = localize(lang, path);
  return {
    title,
    description: summary,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: ogLocale[lang],
      title: fullTitle,
      description: summary,
      url,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: summary,
      images: [SHARE_IMAGE],
    },
  };
}
