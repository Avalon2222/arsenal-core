import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { Team } from "@/components/Team";
import { principlesFor } from "@/content/process";
import { site } from "@/content/site";
import { founders } from "@/content/team";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "About",
    description: `${site.name} is a two-person digital studio based in Indonesia. Founder-led, fixed-price, and built around small businesses.`,
    h1: "Small studio.",
    h1em: "Serious tools.",
    lead: `${site.name} was founded in ${site.founded} on a simple observation: small businesses either pay agency prices for template work, or go without. We set out to be the alternative.`,
    whyLabel: "Why we exist",
    whyTitle: "The good tools should not be reserved for big companies.",
    p1: "A corner shop with a clear website, an assistant that answers at midnight and a dashboard that shows yesterday's sales competes differently.",
    p1strong: "None of that needs a large budget any more. It needs someone who knows how to build it properly.",
    p2: `That is the whole idea behind ${site.name}, short for ${site.expansion}: well-made digital tools, sized and priced for businesses with five employees rather than five hundred. We keep the studio small on purpose, so the people you brief are the people who build.`,
    p3: "We are based in Indonesia and work in English and Bahasa Indonesia. Before starting the studio, our founders spent their time shipping their own products: live maps, data dashboards and AI assistants, more than twenty-five of them, all still running.",
    seeWork: "See the work",
    teamLabel: "Team",
    teamTitle: founders.length > 1 ? "Two founders. No middlemen." : "Founder-led. No middlemen.",
    teamSub: "No sales team, no account managers and no juniors learning on your project. You work with the founders from the first message to launch day.",
    rulesLabel: "Principles",
    rulesTitle: "Six rules we do not bend.",
    build: "See what we build",
    bandTitle: "Work with the people",
    bandEm: "who do the work.",
    bandSub: "Send a brief and a founder replies, usually within one working day.",
  },
  id: {
    title: "Tentang",
    description: `${site.name} adalah studio digital dua orang yang berbasis di Indonesia. Dipimpin langsung oleh founder, harga tetap, dan dibangun untuk bisnis kecil.`,
    h1: "Studio kecil.",
    h1em: "Tools serius.",
    lead: `${site.name} didirikan pada ${site.founded} dari satu pengamatan sederhana: bisnis kecil harus membayar harga agensi untuk pekerjaan template, atau tidak punya sama sekali. Kami hadir sebagai alternatifnya.`,
    whyLabel: "Kenapa kami ada",
    whyTitle: "Tools yang bagus tidak seharusnya hanya untuk perusahaan besar.",
    p1: "Toko di ujung jalan yang punya website jelas, asisten yang menjawab tengah malam, dan dashboard berisi penjualan kemarin akan bersaing dengan cara yang berbeda.",
    p1strong: "Semua itu tidak lagi butuh anggaran besar. Yang dibutuhkan adalah orang yang tahu cara membangunnya dengan benar.",
    p2: `Itulah ide di balik ${site.name}, singkatan dari ${site.expansion}: tools digital yang dibuat dengan baik, dengan ukuran dan harga untuk bisnis dengan lima karyawan, bukan lima ratus. Studio ini sengaja kami jaga tetap kecil, supaya orang yang Anda briefing adalah orang yang membangunnya.`,
    p3: "Kami berbasis di Indonesia dan bekerja dalam Bahasa Indonesia dan Inggris. Sebelum memulai studio ini, para founder sibuk merilis produk sendiri: peta live, dashboard data, dan asisten AI, lebih dari dua puluh lima, semuanya masih berjalan.",
    seeWork: "Lihat karyanya",
    teamLabel: "Tim",
    teamTitle: founders.length > 1 ? "Dua founder. Tanpa perantara." : "Dipimpin founder. Tanpa perantara.",
    teamSub: "Tidak ada tim sales, account manager, atau junior yang belajar di proyek Anda. Anda bekerja dengan para founder dari pesan pertama sampai hari launch.",
    rulesLabel: "Prinsip",
    rulesTitle: "Enam aturan yang tidak kami langgar.",
    build: "Lihat apa yang kami bangun",
    bandTitle: "Bekerja dengan orang",
    bandEm: "yang benar-benar mengerjakannya.",
    bandSub: "Kirim brief dan founder akan membalas, biasanya dalam satu hari kerja.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/about", lang });
}

export default async function AboutPage() {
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
      />

      <section className="section" aria-labelledby="story-title">
        <div className="wrap split">
          <SectionHead number="01" label={t.whyLabel} id="story-title" title={t.whyTitle} />
          <div className="prose reveal">
            <p>
              {t.p1} <strong>{t.p1strong}</strong>
            </p>
            <p>{t.p2}</p>
            <p>
              {t.p3}{" "}
              <Link className="text-link" href={localize(lang, "/work")} style={{ padding: 0 }}>
                {t.seeWork}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="team-title">
        <div className="wrap">
          <SectionHead number="02" label={t.teamLabel} id="team-title" title={t.teamTitle}>
            {t.teamSub}
          </SectionHead>
          <Team />
        </div>
      </section>

      <section className="section" aria-labelledby="principles-title">
        <div className="wrap">
          <SectionHead number="03" label={t.rulesLabel} id="principles-title" title={t.rulesTitle} />
          <div className="features reveal">
            {principlesFor(lang).map((principle, index) => (
              <div key={principle.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </div>
            ))}
          </div>
          <p className="section-foot reveal">
            <Link className="text-link" href={localize(lang, "/services")}>
              {t.build}
              <Icon name="arrow" />
            </Link>
          </p>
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
