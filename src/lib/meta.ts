import type { Metadata } from "next";
import { site } from "@/content/site";

const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}. ${site.tagline}` };

/** Shortens a description to what search results show, without cutting a word in half. */
export function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:]$/, "")}…`;
}

/** Title, description, canonical URL and share card for one page. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const summary = clip(description);
  const fullTitle = `${title} · ${site.name}`;
  return {
    title,
    description: summary,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      title: fullTitle,
      description: summary,
      url: path,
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
