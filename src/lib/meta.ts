import type { Metadata } from "next";
import { site, siteFor } from "@/content/site";
import { localize, ogLocale } from "./i18n";
import type { Lang } from "./i18n";

/** The picture WhatsApp, Instagram and others show next to a shared link, one per language. */
export function shareImages(lang: Lang) {
  return [{ url: lang === "id" ? "/opengraph-image-id" : "/opengraph-image", width: 1200, height: 630, type: "image/png", alt: `${site.name}. ${siteFor(lang).tagline}` }];
}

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

/** Search results cut a title at about this length. The studio name is added where it still fits. */
const TITLE_ROOM = 60;

/** Title, description, canonical URL and share card for one page. */
export function pageMeta({ title, description, path, lang = "en" }: { title: string; description: string; path: string; lang?: Lang }): Metadata {
  const summary = clip(description);
  const fullTitle = `${title} · ${site.name}`;
  const url = localize(lang, path);
  return {
    title: fullTitle.length > TITLE_ROOM ? { absolute: title } : title,
    description: summary,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: ogLocale[lang],
      title: fullTitle,
      description: summary,
      url,
      images: shareImages(lang),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: summary,
      images: shareImages(lang),
    },
  };
}
