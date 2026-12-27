import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Landing } from "@/components/Landing";
import { LOCAL_ROOT } from "@/content/local";
import { getNichePage, nicheFrom, nichePages, nichePath, nicheText } from "@/content/niche";
import { currencyOf } from "@/content/pricing";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ page?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return nichePages.map((page) => ({ page: page.slug ? [page.slug] : [] }));
}

const others = {
  en: { label: "By business", title: "Websites for other kinds of business.", link: "The studio in Cirebon" },
  id: { label: "Per jenis usaha", title: "Website untuk jenis usaha lain.", link: "Web developer di Cirebon" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).page?.join("/") ?? "";
  if (!getNichePage(slug)) return {};
  const lang = await getLang();
  const words = nicheText(lang, slug);
  const from = nicheFrom(lang, currencyOf(lang));
  return pageMeta({ title: words.title.replace("{from}", from), description: words.description.replace("{from}", from), path: nichePath(slug), lang });
}

export default async function NichePage({ params }: Props) {
  const slug = (await params).page?.join("/") ?? "";
  const page = getNichePage(slug);
  if (!page) notFound();
  const lang = await getLang();
  return (
    <Landing
      lang={lang}
      slug={slug}
      textOf={(other) => nicheText(lang, other)}
      pathOf={nichePath}
      slugs={nichePages.map((other) => other.slug)}
      work={page.work}
      prices={page.prices}
      service={page.service}
      areaServed={{ "@type": "Country", name: "Indonesia" }}
      othersLabel={others[lang].label}
      othersTitle={others[lang].title}
      othersLink={{ href: LOCAL_ROOT, label: others[lang].link }}
    />
  );
}
