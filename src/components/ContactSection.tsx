import { BriefWizard } from "@/components/brief/BriefWizard";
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
    sub: "Answer a few questions once, and you get back a price made for your project and a delivery date. No sales call required, no obligation attached.",
    talk: "Prefer to talk first?",
  },
  id: {
    label: "Kontak",
    title: "Ceritakan kebutuhan Anda.",
    titleEm: "Kami beri tahu biayanya.",
    sub: "Jawab beberapa pertanyaan sekali saja, dan Anda menerima harga yang sesuai kebutuhan beserta tanggal selesai. Tanpa telepon sales, tanpa kewajiban apa pun.",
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
  );
}
