import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Landing } from "@/components/Landing";
import { bekasiPages, bekasiPath, bekasiText, getBekasiPage } from "@/content/bekasi";
import { localFrom } from "@/content/local";
import { NICHE_ROOT } from "@/content/niche";
import { currencyOf } from "@/content/pricing";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ page?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return bekasiPages.map((page) => ({ page: page.slug ? [page.slug] : [] }));
}

const others = {
  en: { label: "Bekasi and nearby", title: "More for businesses around here.", link: "Websites by kind of business" },
  id: { label: "Bekasi dan sekitarnya", title: "Yang lain untuk usaha di sekitar sini.", link: "Website per jenis usaha" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).page?.join("/") ?? "";
  const page = getBekasiPage(slug);
  if (!page) return {};
  const lang = await getLang();
  const words = bekasiText(lang, slug);
  const from = localFrom(page, lang, currencyOf(lang));
  return pageMeta({ title: words.title.replace("{from}", from), description: words.description.replace("{from}", from), path: bekasiPath(slug), lang });
}

export default async function BekasiPage({ params }: Props) {
  const slug = (await params).page?.join("/") ?? "";
  const page = getBekasiPage(slug);
  if (!page) notFound();
  const lang = await getLang();
  return (
    <Landing
      lang={lang}
      slug={slug}
      textOf={(other) => bekasiText(lang, other)}
      pathOf={bekasiPath}
      slugs={bekasiPages.map((other) => other.slug)}
      work={page.work}
      prices={page.prices}
      service={page.service}
      areaServed={page.areas.map((name) => ({ "@type": "AdministrativeArea", name }))}
      othersLabel={others[lang].label}
      othersTitle={others[lang].title}
      othersLink={{ href: NICHE_ROOT, label: others[lang].link }}
    />
  );
}
