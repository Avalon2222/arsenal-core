import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PRIVACY_UPDATED, privacyFor } from "@/content/privacy";
import { site } from "@/content/site";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Privacy policy",
    description: `What ${site.name} does with the data you send through this site: what we receive, what it is for, who processes it and how to have it deleted.`,
    h1: "Your data,",
    h1em: "in plain words.",
    lead: `This page explains what ${site.name} does with the data you send through this site. The short version: we use it to reply to you, and we never sell it.`,
    updated: "Last updated",
  },
  id: {
    title: "Kebijakan privasi",
    description: `Apa yang ${site.name} lakukan dengan data yang Anda kirim lewat situs ini: apa yang kami terima, untuk apa, siapa yang memprosesnya, dan cara menghapusnya.`,
    h1: "Data Anda,",
    h1em: "dijelaskan apa adanya.",
    lead: `Halaman ini menjelaskan apa yang ${site.name} lakukan dengan data yang Anda kirim lewat situs ini. Singkatnya: dipakai untuk membalas Anda, dan tidak pernah kami jual.`,
    updated: "Terakhir diperbarui",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/privacy", lang });
}

/** Turns the studio's address inside a sentence into a mail link. */
function withMail(sentence: string) {
  const [before, after] = sentence.split(site.contact.email);
  if (after === undefined) return sentence;
  return (
    <>
      {before}
      <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
      {after}
    </>
  );
}

export default async function PrivacyPage() {
  const lang = await getLang();
  const t = text[lang];
  const updated = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(PRIVACY_UPDATED));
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
      <section className="section">
        <div className="wrap legal">
          {privacyFor(lang).map((section) => (
            <section key={section.id} className="legal-row" aria-labelledby={section.id}>
              <h2 id={section.id}>{section.title}</h2>
              <div className="prose">
                {section.paragraphs?.map((paragraph) => <p key={paragraph}>{withMail(paragraph)}</p>)}
                {section.items ? (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.text}>
                        <strong>{item.term}:</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
          <p className="legal-date">
            {t.updated}: <time dateTime={PRIVACY_UPDATED}>{updated}</time>
          </p>
        </div>
      </section>
    </>
  );
}
