import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { JourneyFilm } from "@/components/journey/JourneyFilm";
import { JourneyFlow } from "@/components/journey/JourneyFlow";
import { Prepare } from "@/components/journey/Prepare";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { FILMS } from "@/content/film";
import { PROMISES, STAGES } from "@/content/journey";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "How it works",
    seo: "How a Website Project Works, in Six Clear Stages",
    description: `From your first brief to a live product: the six stages of a project with ${site.name}, what you do, what we do and what you hold at each step.`,
    h1: "From brief to live,",
    h1em: "in six clear stages.",
    lead: "You fill in one form. We answer within a working day with a price that does not move, build it where you can watch, and stay after launch. Here is the whole road, stage by stage.",
    start: "Start your brief",
    packages: "See packages",
    filmLabel: "The short version",
    filmTitle: "The whole road in under a minute.",
    filmSub: "The six stages from your side as the client, from filling in the brief to a live product.",
    flowLabel: "The flow",
    flowTitle: "What happens, and whose turn it is.",
    flowSub: "Each stage shows your part, our part and what you hold when it ends.",
    prepLabel: "Before you start",
    prepTitle: "What to have ready.",
    prepSub: "The brief form asks for exactly this, so you only gather it once. Pick your service to see its list.",
    vowLabel: "Agreed from day one",
    vowTitle: "Six things that do not change.",
    vowSub: "Payment, feedback rounds, free fixes and ownership are written into the terms of service, not only onto this page.",
    terms: "Read the terms of service",
    bandTitle: "Ready when you are.",
    bandText: "Five minutes on the brief form, and a founder replies within one working day.",
  },
  id: {
    title: "Cara kerja",
    seo: "Cara Kerja: Proses Pembuatan Website dalam 6 Tahap",
    description: `Dari brief pertama sampai produk live: enam tahap proyek bersama ${site.name}, apa yang Anda lakukan, apa yang kami lakukan, dan apa yang Anda pegang di tiap tahap.`,
    h1: "Dari brief sampai live,",
    h1em: "dalam enam tahap yang jelas.",
    lead: "Anda mengisi satu form. Kami membalas dalam satu hari kerja dengan harga yang tidak berubah, membangunnya di tempat yang bisa Anda pantau, dan tetap ada setelah launch. Ini seluruh jalannya, tahap demi tahap.",
    start: "Mulai brief Anda",
    packages: "Lihat paket",
    filmLabel: "Versi singkat",
    filmTitle: "Seluruh alurnya dalam 57 detik.",
    filmSub: "Enam tahap dari sisi Anda sebagai klien, dari mengisi brief sampai produk live.",
    flowLabel: "Alurnya",
    flowTitle: "Apa yang terjadi, dan giliran siapa.",
    flowSub: "Tiap tahap memperlihatkan bagian Anda, bagian kami, dan apa yang Anda pegang saat tahap itu selesai.",
    prepLabel: "Sebelum mulai",
    prepTitle: "Yang perlu disiapkan.",
    prepSub: "Form brief menanyakan persis hal ini, jadi Anda cukup mengumpulkannya sekali. Pilih layanan untuk melihat daftarnya.",
    vowLabel: "Disepakati sejak hari pertama",
    vowTitle: "Enam hal yang tidak berubah.",
    vowSub: "Pembayaran, putaran feedback, perbaikan gratis, dan kepemilikan tertulis di syarat layanan, bukan hanya di halaman ini.",
    terms: "Baca syarat layanan",
    bandTitle: "Kami siap kapan pun Anda siap.",
    bandText: "Lima menit di form brief, dan founder membalas dalam satu hari kerja.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].seo, description: text[lang].description, path: "/how-it-works", lang });
}

/** The whole road from brief to live product, for someone deciding whether to send a brief. */
export default async function HowItWorksPage() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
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
      >
        <div className="cta-row reveal" data-delay="3">
          <Link className="btn btn-primary" href={to("/brief")}>
            {t.start}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href={to("/#pricing")}>
            {t.packages}
          </Link>
        </div>
      </PageHero>

      {FILMS[lang] ? (
        <section className="section section-tight section-alt" id="film" aria-labelledby="film-title">
          <div className="wrap">
            <SectionHead label={t.filmLabel} id="film-title" title={t.filmTitle}>
              {t.filmSub}
            </SectionHead>
            <JourneyFilm />
          </div>
        </section>
      ) : null}

      <section className="section section-tight" id="flow" aria-labelledby="flow-title">
        <div className="wrap">
          <SectionHead number="01" label={t.flowLabel} id="flow-title" title={t.flowTitle}>
            {t.flowSub}
          </SectionHead>
          <ol className="jf-jump reveal">
            {STAGES.map((stage, index) => (
              <li key={stage.id}>
                <a href={`#stage-${stage.id}`}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  {stage.name[lang]}
                </a>
              </li>
            ))}
          </ol>
          <JourneyFlow />
        </div>
      </section>

      <section className="section section-alt" id="prepare" aria-labelledby="prepare-title">
        <div className="wrap">
          <SectionHead number="02" label={t.prepLabel} id="prepare-title" title={t.prepTitle}>
            {t.prepSub}
          </SectionHead>
          <Prepare services={servicesFor(lang).map((service) => ({ slug: service.slug, name: service.name, icon: service.icon }))} />
        </div>
      </section>

      <section className="section" id="promises" aria-labelledby="promises-title">
        <div className="wrap">
          <SectionHead number="03" label={t.vowLabel} id="promises-title" title={t.vowTitle}>
            {t.vowSub}
          </SectionHead>
          <ul className="vows">
            {PROMISES.map((promise) => (
              <li className="vow reveal" key={promise.label.en}>
                <b>{promise.value[lang]}</b>
                <span>{promise.label[lang]}</span>
                <p>{promise.text[lang]}</p>
              </li>
            ))}
          </ul>
          <p className="section-foot reveal">
            <Link className="text-link" href={to("/terms")}>
              {t.terms}
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <CtaBand title={t.bandTitle} href="/brief" cta={t.start}>
        {t.bandText}
      </CtaBand>
    </>
  );
}
