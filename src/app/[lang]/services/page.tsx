import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { alwaysIncludedFor, servicesFor } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Services",
    description: "Websites, AI chatbots, data dashboards, workflow automation and monthly care for small businesses. Fixed packages with clear prices and delivery dates.",
    h1: "Five services.",
    h1em: "One standard.",
    lead: "Everything a small business needs to look sharp, answer faster and stop doing the same task twice. Each service is a fixed package: you know the scope, the price and the date before we start.",
    start: "Start a project",
    compare: "Compare prices",
    all: "All services",
    includedLabel: "Always included",
    includedTitle: "Whatever you choose, this comes with it.",
    includedSub: "The parts of a project that are easy to skip and expensive to skip. They are in every package, at every tier.",
    processLabel: "Process",
    processTitle: "The same four steps, every time.",
    processSub: "Predictable for you, repeatable for us. It is how small projects ship in days.",
    bandTitle: "Not sure which one you need?",
    bandEm: "Describe the problem.",
    bandSub: "Tell us what is slowing the business down. We will recommend the smallest thing that fixes it.",
  },
  id: {
    title: "Layanan",
    description: "Website, chatbot AI, dashboard data, otomasi workflow, dan perawatan bulanan untuk bisnis kecil. Paket tetap dengan harga dan tanggal selesai yang jelas.",
    h1: "Lima layanan.",
    h1em: "Satu standar.",
    lead: "Semua yang dibutuhkan bisnis kecil untuk tampil meyakinkan, menjawab lebih cepat, dan berhenti mengerjakan hal yang sama dua kali. Setiap layanan adalah paket tetap: Anda tahu scope, harga, dan tanggalnya sebelum kami mulai.",
    start: "Mulai proyek",
    compare: "Bandingkan harga",
    all: "Semua layanan",
    includedLabel: "Selalu termasuk",
    includedTitle: "Apa pun pilihannya, ini sudah termasuk.",
    includedSub: "Bagian proyek yang gampang dilewatkan, dan mahal kalau dilewatkan. Semuanya ada di setiap paket, di setiap tier.",
    processLabel: "Proses",
    processTitle: "Empat langkah yang sama, setiap kali.",
    processSub: "Bisa ditebak untuk Anda, bisa diulang untuk kami. Begitulah proyek kecil selesai dalam hitungan hari.",
    bandTitle: "Belum yakin butuh yang mana?",
    bandEm: "Ceritakan masalahnya.",
    bandSub: "Beri tahu kami apa yang memperlambat bisnis Anda. Kami rekomendasikan solusi terkecil yang bisa membereskannya.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/services", lang });
}

export default async function ServicesPage() {
  const lang = await getLang();
  const t = text[lang];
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
          <Link className="btn btn-primary" href={localize(lang, "/contact")}>
            {t.start}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href={localize(lang, "/pricing")}>
            {t.compare}
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-labelledby="all-services">
        <div className="wrap">
          <h2 className="sr" id="all-services">
            {t.all}
          </h2>
          <div className="svc-grid">
            {servicesFor(lang).map((service, index) => (
              <ServiceCard key={service.slug} service={service} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="included-title">
        <div className="wrap">
          <SectionHead number="01" label={t.includedLabel} id="included-title" title={t.includedTitle}>
            {t.includedSub}
          </SectionHead>
          <div className="features reveal">
            {alwaysIncludedFor(lang).map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap">
          <SectionHead number="02" label={t.processLabel} id="process-title" title={t.processTitle}>
            {t.processSub}
          </SectionHead>
          <Steps />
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
