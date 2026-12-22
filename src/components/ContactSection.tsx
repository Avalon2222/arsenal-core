import { BriefBuilder } from "@/components/BriefBuilder";
import { Channels } from "@/components/Channels";
import { SectionHead } from "@/components/SectionHead";
import { SocialLinks } from "@/components/SocialLinks";
import { servicesFor } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { getLang } from "@/lib/lang";

const text = {
  en: {
    label: "Contact",
    title: "Tell us what you need.",
    titleEm: "We will tell you what it costs.",
    sub: "Fill in the brief and you get back a price made for your project and a delivery date. No sales call required, no obligation attached.",
    next: "What happens next",
    steps: [
      ["We read it properly", "A founder replies, usually within one working day, with any questions."],
      ["You get a blueprint", "One page with the scope, your price and the delivery date."],
      ["You decide", "Approve it and we start. If it is not right, you owe us nothing."],
    ],
    talk: "Prefer to talk first?",
  },
  id: {
    label: "Kontak",
    title: "Ceritakan kebutuhan Anda.",
    titleEm: "Kami beri tahu biayanya.",
    sub: "Isi brief-nya, dan Anda akan menerima harga yang sesuai kebutuhan beserta tanggal selesai. Tanpa telepon sales, tanpa kewajiban apa pun.",
    next: "Setelah ini apa?",
    steps: [
      ["Kami baca dengan saksama", "Founder akan membalas, biasanya dalam satu hari kerja, kalau ada yang perlu ditanyakan."],
      ["Anda dapat blueprint", "Satu halaman berisi scope, harga, dan tanggal selesai."],
      ["Anda yang memutuskan", "Setujui dan kami mulai. Kalau belum pas, Anda tidak berutang apa pun."],
    ],
    talk: "Mau ngobrol dulu?",
  },
};

/** The brief form and contact channels, shown as the last section of the home page (#contact). */
export async function ContactSection({ number }: { number: string }) {
  const lang = await getLang();
  const t = text[lang];
  return (
    <section className="section section-alt" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <SectionHead
          number={number}
          label={t.label}
          id="contact-title"
          title={
            <>
              {t.title} <em>{t.titleEm}</em>
            </>
          }
        >
          {t.sub}
        </SectionHead>
        <div className="contact-grid">
          <BriefBuilder
            companyName={site.name}
            services={servicesFor(lang).map((service) => ({ slug: service.slug, name: service.name }))}
            channels={contactChannels(lang)}
          />
          <aside>
            <div className="aside-card">
              <h3>{t.next}</h3>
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
              <h3>{t.talk}</h3>
              <Channels />
              <SocialLinks />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
