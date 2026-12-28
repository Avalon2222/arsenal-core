import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Landing } from "@/components/Landing";
import { getLocalPage, localFrom, localPages, localPath, localText } from "@/content/local";
import { NICHE_ROOT } from "@/content/niche";
import { currencyOf } from "@/content/pricing";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ page?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return localPages.map((page) => ({ page: page.slug ? [page.slug] : [] }));
}

const others = {
  en: { label: "Cirebon and nearby", title: "More for businesses in this region.", link: "Websites by kind of business" },
  id: { label: "Cirebon dan sekitarnya", title: "Halaman lain untuk usaha di daerah ini.", link: "Website per jenis usaha" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).page?.join("/") ?? "";
  const page = getLocalPage(slug);
  if (!page) return {};
  const lang = await getLang();
  const words = localText(lang, slug);
  const from = localFrom(page, lang, currencyOf(lang));
  return pageMeta({ title: words.title.replace("{from}", from), description: words.description.replace("{from}", from), path: localPath(slug), lang });
}

export default async function LocalPage({ params }: Props) {
  const slug = (await params).page?.join("/") ?? "";
  const page = getLocalPage(slug);
  if (!page) notFound();
  const lang = await getLang();
  return (
    <Landing
      lang={lang}
      slug={slug}
      textOf={(other) => localText(lang, other)}
      pathOf={localPath}
      slugs={localPages.map((other) => other.slug)}
      work={page.work}
      prices={page.prices}
      service={page.service}
      areaServed={page.areas.map((name) => ({ "@type": "AdministrativeArea", name, containedInPlace: { "@type": "AdministrativeArea", name: "Jawa Barat" } }))}
      meet={lang === "id" ? "Di Cirebon, dengan janji" : "In Cirebon, by appointment"}
      othersLabel={others[lang].label}
      othersTitle={others[lang].title}
      othersLink={{ href: NICHE_ROOT, label: others[lang].link }}
    />
  );
}
