import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { WorkCard } from "@/components/WorkCard";
import { WorkGrid } from "@/components/WorkGrid";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { workList } from "@/content/work";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Work",
    description: `Products designed, built and run by the founders of ${site.name}: web applications, AI assistants, dashboards and data pipelines. All live, most open source.`,
    h1: "Proof,",
    h1em: "not promises.",
    lead: `${site.name} is a new studio, so there are no client logos to show yet. What we can show is better evidence: products our founders designed, built and still run, plus concept projects for realistic (fictional) businesses that show exactly what each service delivers. Every one is live, and most are open source, so you can read the code as well as click around.`,
    all: "All projects",
    bandTitle: "Yours could be",
    bandEm: "the next one here.",
    bandSub: "Early clients get the founders' full attention, and a case study they are proud to be in.",
  },
  id: {
    title: "Karya",
    description: `Produk yang didesain, dibangun, dan dijalankan para founder ${site.name}: aplikasi web, asisten AI, dashboard, dan pipeline data. Semuanya live, sebagian besar open source.`,
    h1: "Bukti,",
    h1em: "bukan janji.",
    lead: `${site.name} adalah studio baru, jadi belum ada logo klien yang bisa ditampilkan. Yang bisa kami tunjukkan justru bukti yang lebih baik: produk yang didesain, dibangun, dan masih dijalankan para founder, plus proyek konsep untuk bisnis fiktif yang realistis, supaya Anda bisa melihat langsung hasil tiap layanan. Semuanya live, dan sebagian besar open source, jadi Anda bisa membaca kodenya sekaligus mencobanya.`,
    all: "Semua proyek",
    bandTitle: "Proyek Anda bisa jadi",
    bandEm: "yang berikutnya di sini.",
    bandSub: "Klien awal mendapat perhatian penuh dari para founder, dan studi kasus yang bisa mereka banggakan.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/work", lang });
}

export default async function WorkPage() {
  const lang = await getLang();
  const t = text[lang];
  const work = workList(lang);
  const filters = servicesFor(lang)
    .map((service) => ({ slug: service.slug, label: service.shortName, count: work.filter((item) => item.services.includes(service.slug)).length }))
    .filter((filter) => filter.count > 0);

  return (
    <>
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
          <h2 className="sr" id="work-list">
            {t.all}
          </h2>
          <WorkGrid filters={filters} cards={work.map((item) => ({ slug: item.slug, services: item.services, node: <WorkCard item={item} /> }))} />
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
