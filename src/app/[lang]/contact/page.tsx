import type { Metadata } from "next";
import { BriefBuilder } from "@/components/BriefBuilder";
import { Channels } from "@/components/Channels";
import { PageHero } from "@/components/PageHero";
import { servicesFor } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Contact",
    description: `Start a project with ${site.name}. Send a one-minute brief and get a fixed price and a delivery date back.`,
    h1: "Tell us what you need.",
    h1em: "We will tell you what it costs.",
    lead: "Fill in the brief and you get back a fixed price and a delivery date. No sales call required, no obligation attached.",
    next: "What happens next",
    steps: [
      ["We read it properly", "A founder replies, usually within one working day, with any questions."],
      ["You get a blueprint", "One page with the scope, the fixed price and the delivery date."],
      ["You decide", "Approve it and we start. If it is not right, you owe us nothing."],
    ],
    talk: "Prefer to talk first?",
  },
  id: {
    title: "Kontak",
    description: `Mulai proyek dengan ${site.name}. Kirim brief satu menit, dan dapatkan harga tetap serta tanggal selesai.`,
    h1: "Ceritakan kebutuhan Anda.",
    h1em: "Kami beri tahu biayanya.",
    lead: "Isi brief-nya, dan Anda akan menerima harga tetap beserta tanggal selesai. Tanpa telepon sales, tanpa kewajiban apa pun.",
    next: "Setelah ini apa?",
    steps: [
      ["Kami baca dengan saksama", "Founder akan membalas, biasanya dalam satu hari kerja, kalau ada yang perlu ditanyakan."],
      ["Anda dapat blueprint", "Satu halaman berisi scope, harga tetap, dan tanggal selesai."],
      ["Anda yang memutuskan", "Setujui dan kami mulai. Kalau belum pas, Anda tidak berutang apa pun."],
    ],
    talk: "Mau ngobrol dulu?",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/contact", lang });
}

export default async function ContactPage() {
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
      <section className="section section-tight">
        <div className="wrap contact-grid">
          <BriefBuilder
            companyName={site.name}
            services={servicesFor(lang).map((service) => ({ slug: service.slug, name: service.name }))}
            channels={contactChannels(lang)}
          />
          <aside>
            <div className="aside-card">
              <h2>{t.next}</h2>
              <ol>
                {t.steps.map(([title, body]) => (
                  <li key={title}>
                    <span>
                      <b>{title}</b>
                      {body}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="aside-card">
              <h2>{t.talk}</h2>
              <Channels />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
