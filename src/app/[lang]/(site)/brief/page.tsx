import type { Metadata } from "next";
import { BriefWizard } from "@/components/brief/BriefWizard";
import { Channels } from "@/components/Channels";
import { PageHero } from "@/components/PageHero";
import { SocialLinks } from "@/components/SocialLinks";
import { servicesFor } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Project brief",
    seo: "Project Brief: Fixed Price in One Working Day",
    description: `Tell ${site.name} what you need in about five minutes. The questions adapt to the services you pick, and a founder replies within one working day with a fixed price and a date.`,
    h1: "Tell us once.",
    h1em: "We take it from there.",
    lead: "Five short steps, and only the questions that fit what you need. A founder reads your brief and replies within one working day with a one-page blueprint: what we build, what it costs and when it ships.",
    talk: "Prefer to talk first?",
  },
  id: {
    title: "Brief proyek",
    seo: "Form Brief Website & Aplikasi, Isi dalam 5 Menit",
    description: `Ceritakan kebutuhan Anda ke ${site.name} dalam sekitar lima menit. Pertanyaannya menyesuaikan layanan yang dipilih, dan founder membalas dalam satu hari kerja dengan harga tetap dan tanggal selesai.`,
    h1: "Ceritakan sekali.",
    h1em: "Sisanya kami yang kerjakan.",
    lead: "Lima langkah singkat, dan hanya pertanyaan yang sesuai kebutuhan Anda. Founder membaca brief Anda dan membalas dalam satu hari kerja dengan blueprint satu halaman: apa yang dibangun, berapa biayanya, dan kapan selesai.",
    talk: "Mau ngobrol dulu?",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].seo, description: text[lang].description, path: "/brief", lang });
}

/** The brief form on a page of its own: the address to send a prospect straight to. */
export default async function BriefPage() {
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
      <section className="section section-tight" aria-labelledby="brief-form">
        <div className="wrap">
          <h2 className="sr" id="brief-form">
            {t.title}
          </h2>
          <BriefWizard
            companyName={site.name}
            services={servicesFor(lang).map((service) => ({ slug: service.slug, name: service.name, icon: service.icon }))}
            channels={contactChannels(lang)}
            aside={
              <div className="aside-card">
                <h3>{t.talk}</h3>
                <Channels />
                <SocialLinks />
              </div>
            }
          />
        </div>
      </section>
    </>
  );
}
