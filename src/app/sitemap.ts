import type { MetadataRoute } from "next";
import { AREAS_ROOT, AREAS_UPDATED } from "@/content/areas";
import { articlePath, articles, ARTICLES_ROOT } from "@/content/articles";
import { bekasiPages, bekasiPath, BEKASI_UPDATED } from "@/content/bekasi";
import { brandPath, brands, BRANDS_UPDATED } from "@/content/brands";
import { LEGAL_PAGES } from "@/content/legal";
import { localPages, localPath, LOCAL_UPDATED } from "@/content/local";
import { nichePages, nichePath, NICHE_UPDATED } from "@/content/niche";
import { PROFILE_UPDATED } from "@/content/profile";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { toolPath, tools, TOOLS_ROOT, TOOLS_UPDATED } from "@/content/tools";
import { localize } from "@/lib/i18n";

/** ISO date of the last real change to the home page, portfolio, prices, builder, brief and services. */
const PAGES_UPDATED = "2027-01-02";

export default function sitemap(): MetadataRoute.Sitemap {
  const legal = LEGAL_PAGES.map((page) => page.path);
  const local = localPages.map((page) => localPath(page.slug));
  const bekasi = bekasiPages.map((page) => bekasiPath(page.slug));
  const niche = nichePages.map((page) => nichePath(page.slug));
  const family = brands.map((brand) => brandPath(brand.slug));
  const written = new Map(articles.map((article) => [articlePath(article.slug), article.updated]));
  for (const tool of tools) written.set(toolPath(tool.slug), tool.updated);
  const pages = ["/", "/work", "/pricing", "/build", "/brief", "/how-it-works", "/profile", ...family, ...bekasi, ...local, ...niche, AREAS_ROOT, TOOLS_ROOT, ARTICLES_ROOT, ...written.keys(), ...legal, ...services.map((service) => `/services/${service.slug}`)];
  const priority = (path: string) => (path === "/" ? 1 : legal.includes(path) ? 0.3 : path.startsWith("/services/") || path === "/build" || path === "/brief" || path === "/how-it-works" || bekasi.includes(path) || local.includes(path) || niche.includes(path) || path.startsWith(`${TOOLS_ROOT}/`) ? 0.9 : 0.8);
  const entry = (path: string, lang: "en" | "id") => ({
    url: `${site.url}${localize(lang, path) === "/" ? "" : localize(lang, path)}`,
    ...(bekasi.includes(path) ? { lastModified: BEKASI_UPDATED } : local.includes(path) ? { lastModified: LOCAL_UPDATED } : niche.includes(path) ? { lastModified: NICHE_UPDATED } : path === AREAS_ROOT ? { lastModified: AREAS_UPDATED } : family.includes(path) ? { lastModified: BRANDS_UPDATED } : written.has(path) ? { lastModified: written.get(path) } : path === TOOLS_ROOT ? { lastModified: TOOLS_UPDATED } : path === "/profile" ? { lastModified: PROFILE_UPDATED } : legal.includes(path) ? {} : { lastModified: PAGES_UPDATED }),
    changeFrequency: "monthly" as const,
    priority: lang === "en" ? priority(path) : priority(path) - 0.1,
    alternates: { languages: { en: `${site.url}${path === "/" ? "" : path}`, id: `${site.url}${localize("id", path)}` } },
  });
  return pages.flatMap((path) => [entry(path, "en"), entry(path, "id")]);
}
