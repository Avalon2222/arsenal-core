import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { WorkCard } from "@/components/WorkCard";
import { WorkGrid } from "@/components/WorkGrid";
import { PROJECT_COUNT } from "@/content/count";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { conceptWorkFor, demoLink, primaryService, WORK_PICKS } from "@/content/work";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Work",
    seo: "Portfolio: Websites, Chatbots & Dashboards to Try",
    description: `${PROJECT_COUNT} concept projects by ${site.name}: websites, AI chatbots, data analytics & dashboards and workflow optimization, built for fictional businesses. Every one is a live product you can try.`,
    h1: "Proof,",
    h1em: "not promises.",
    lead: `${site.name} is a new studio, so there are no client logos to show yet. What we can show is better evidence: ${PROJECT_COUNT} concept projects built for businesses like yours. The businesses are invented, the products are real and live, so you can try each one before asking for a quote.`,
    label: "Concept projects",
    listTitle: "Built for businesses like yours.",
    bandTitle: "Yours could be",
    bandEm: "the next one here.",
    bandSub: "Early clients get the founders' full attention, and a case study they are proud to be in.",
  },
  id: {
    title: "Karya",
    seo: "Portofolio Website, Chatbot & Dashboard, Bisa Dicoba",
    description: `${PROJECT_COUNT} proyek konsep ${site.name}: website, chatbot AI, data analytics & dashboard, dan workflow optimization yang dibuat untuk bisnis fiktif. Semuanya produk live yang bisa langsung dicoba.`,
    h1: "Bukti,",
    h1em: "bukan janji.",
    lead: `${site.name} adalah studio baru, jadi belum ada logo klien yang bisa ditampilkan. Yang bisa kami tunjukkan justru bukti yang lebih baik: ${PROJECT_COUNT} proyek konsep untuk bisnis seperti milik Anda. Bisnisnya rekaan, produknya nyata dan live, jadi Anda bisa mencoba masing-masing sebelum meminta penawaran.`,
    label: "Proyek konsep",
    listTitle: "Dibuat untuk bisnis seperti milik Anda.",
    bandTitle: "Proyek Anda bisa jadi",
    bandEm: "yang berikutnya di sini.",
    bandSub: "Klien awal mendapat perhatian penuh dari para founder, dan studi kasus yang bisa mereka banggakan.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].seo, description: text[lang].description, path: "/work", lang });
}

export default async function WorkPage() {
  const lang = await getLang();
  const t = text[lang];
  const work = conceptWorkFor(lang);
  const filters = servicesFor(lang)
    .map((service) => ({ slug: service.slug, label: service.shortName, count: work.filter((item) => primaryService(item) === service.slug).length }))
    .filter((filter) => filter.count > 0);

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.seo,
    description: t.description,
    url: `${site.url}${localize(lang, "/work")}`,
    inLanguage: lang,
    publisher: { "@id": `${site.url}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: work.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@type": "CreativeWork", name: item.title, description: item.hook, url: demoLink(item.live, lang), creator: { "@id": `${site.url}/#organization` } },
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <PageHero
        crumbs={[{ label: t.title }]}
        eyebrow={t.title}
        title={
          <>
            {t.h1} <em>{t.h1em}</em>
          </>
        }
        lead={t.lead}
      />
      <section className="section" aria-labelledby="work-list">
        <div className="wrap">
          <header className="concepts-head reveal">
            <p className="label">
              <span>{t.label}</span>
            </p>
            <h2 id="work-list">{t.listTitle}</h2>
          </header>
          <WorkGrid
            wide
            filters={filters}
            cards={work.map((item) => ({
              slug: item.slug,
              // Filed under its main service, the same way the home page groups the demos.
              services: [primaryService(item)],
              // The main project and one of each kind come first; the rest waits behind "show all".
              pick: Boolean(item.featured) || WORK_PICKS.includes(item.slug),
              node: <WorkCard item={item} detailed lead={item.featured} sizes="(min-width: 720px) 50vw, 100vw" />,
            }))}
          />
        </div>
      </section>
      <CtaBand
        title={
          <>
            {t.bandTitle} <em>{t.bandEm}</em>
          </>
        }
      >
        {t.bandSub}
      </CtaBand>
    </>
  );
}
