import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { ToolCard } from "@/components/tools/ToolCard";
import { site } from "@/content/site";
import { toolPath, tools, toolsText, TOOLS_ROOT } from "@/content/tools";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    note: "Free, without an account. What you type stays on your device.",
    band: "Doing the same thing every day?",
    bandEm: "Let it run by itself.",
    bandSub: "These tools handle one invoice or one link at a time. When it becomes dozens, we build the version that works straight from your orders.",
    bandCta: "Tell us what repeats",
  },
  id: {
    note: "Gratis, tanpa akun. Yang Anda ketik tetap di perangkat Anda.",
    band: "Mengerjakan hal yang sama setiap hari?",
    bandEm: "Biarkan berjalan sendiri.",
    bandSub: "Alat ini mengerjakan satu invoice atau satu link setiap kali. Kalau sudah puluhan, kami buatkan versi yang bekerja langsung dari data pesanan Anda.",
    bandCta: "Ceritakan kebutuhannya",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const words = toolsText(lang);
  return pageMeta({ title: words.title, description: words.description, path: TOOLS_ROOT, lang });
}

export default async function ToolsPage() {
  const lang = await getLang();
  const t = text[lang];
  const words = toolsText(lang);
  const to = (path: string) => localize(lang, path);
  const url = `${site.url}${to(TOOLS_ROOT)}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: words.title,
        description: words.description,
        url,
        inLanguage: lang,
        publisher: { "@id": `${site.url}/#organization` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: tools.map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool[lang].name, url: `${site.url}${to(toolPath(tool.slug))}` })),
        },
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className="tl-hero">
        <PageHero
          crumbs={[{ label: words.crumb }]}
          eyebrow={words.crumb}
          title={
            <>
              {words.headline.lead} <em>{words.headline.em}</em>
            </>
          }
          lead={words.intro}
        >
          <p className="tl-note reveal" data-delay="3">
            <Icon name="lock" />
            {t.note}
          </p>
        </PageHero>
      </div>
      <section className="section tl-section" aria-label={words.crumb}>
        <div className="wrap">
          <div className="tl-list reveal">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} lang={lang} heading="h2" />
            ))}
          </div>
        </div>
      </section>
      <CtaBand
        href="/#contact"
        cta={t.bandCta}
        title={
          <>
            {t.band} <em>{t.bandEm}</em>
          </>
        }
      >
        {t.bandSub}
      </CtaBand>
    </>
  );
}
