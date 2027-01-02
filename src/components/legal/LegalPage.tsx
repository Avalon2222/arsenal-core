import type { Metadata } from "next";
import { Link } from "../Link";
import { CookieButton } from "@/components/CookieButton";
import { PageHero } from "@/components/PageHero";
import { ProfileToc } from "@/components/ProfileToc";
import { LEGAL_PAGES, LEGAL_VERSION, legalDoc } from "@/content/legal";
import type { LegalKey } from "@/content/legal";
import type { LegalBlock } from "@/content/legal/types";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { site } from "@/content/site";
import { legalInline } from "./inline";
import "./legal.css";

const text = {
  en: {
    eyebrow: "Legal",
    documents: "Legal documents",
    contents: "Contents",
    founded: "ADFA STONES was officially launched on",
    first: "First published",
    updated: "Last updated",
    language: "Available in Indonesian and English. The Indonesian version applies if they differ.",
    summaryNote: "This summary helps you read. The full text below is what counts.",
    article: "Section",
    top: "Back to top",
  },
  id: {
    eyebrow: "Legal",
    documents: "Dokumen legal",
    contents: "Daftar isi",
    founded: "ADFA STONES resmi berdiri pada",
    first: "Pertama terbit",
    updated: "Terakhir diperbarui",
    language: "Tersedia dalam Bahasa Indonesia dan Inggris. Kalau berbeda, versi Bahasa Indonesia yang berlaku.",
    summaryNote: "Ringkasan ini membantu membaca. Yang berlaku adalah teks lengkap di bawah.",
    article: "Pasal",
    top: "Kembali ke atas",
  },
};

export async function legalMetadata(key: LegalKey): Promise<Metadata> {
  const lang = await getLang();
  const doc = legalDoc(key, lang);
  const path = LEGAL_PAGES.find((page) => page.key === key)!.path;
  return pageMeta({ title: doc.title, description: doc.description, path, lang });
}

/** The layout shared by the privacy policy, the terms and the intellectual property page. */
export async function LegalPage({ doc: key }: { doc: LegalKey }) {
  const lang = await getLang();
  const t = text[lang];
  const doc = legalDoc(key, lang);
  const long = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" });
  const date = (iso: string) => <time dateTime={iso}>{long.format(new Date(iso))}</time>;
  const first = LEGAL_PAGES.find((page) => page.key === key)!.firstPublished;
  const inline = (value: string) => legalInline(value, lang);

  /** Text blocks of a section become numbered clauses, so a letter or an email can point at "13.2". */
  const block = (item: LegalBlock, index: number, section: number, clause: number) => {
    if (typeof item === "string") {
      const number = `${section}.${clause}`;
      return (
        <p key={index} className="lg-clause" id={`c${section}-${clause}`}>
          <a className="lg-num" href={`#c${section}-${clause}`} aria-label={`${t.article} ${number}`}>
            {number}
          </a>
          <span>{inline(item)}</span>
        </p>
      );
    }
    if ("list" in item) {
      return (
        <ol key={index} className="lg-list">
          {item.list.map((entry) => (
            <li key={entry}>
              <span>{inline(entry)}</span>
            </li>
          ))}
        </ol>
      );
    }
    if ("terms" in item) {
      return (
        <dl key={index} className="lg-terms">
          {item.terms.map((entry) => (
            <div key={entry.term}>
              <dt>{entry.term}</dt>
              <dd>{inline(entry.text)}</dd>
            </div>
          ))}
        </dl>
      );
    }
    return (
      <div key={index} className="lg-cards">
        {item.cards.map((card) => (
          <article key={card.title} className="lg-card">
            <h3>{card.title}</h3>
            <dl>
              {card.rows.map((row) => (
                <div key={row.term}>
                  <dt>{row.term}</dt>
                  <dd>{inline(row.text)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    );
  };

  return (
    <>
      <PageHero
        crumbs={[{ label: doc.title }]}
        eyebrow={t.eyebrow}
        title={
          <>
            {doc.h1} <em>{doc.h1em}</em>
          </>
        }
        lead={doc.lead}
      >
        <nav className="lg-tabs" aria-label={t.documents}>
          {LEGAL_PAGES.map((page) => (
            <Link key={page.key} href={localize(lang, page.path)} aria-current={page.key === key ? "page" : undefined}>
              {legalDoc(page.key, lang).tab}
            </Link>
          ))}
        </nav>
      </PageHero>
      <section className="section pf lg">
        <div className="wrap pf-layout">
          <ProfileToc title={t.contents} items={doc.sections.map((section) => ({ id: section.id, label: section.title }))} />
          <article className="pf-article">
            <aside className="lg-summary" aria-labelledby="lg-summary-title">
              <h2 id="lg-summary-title">{doc.summary.title}</h2>
              <ul>
                {doc.summary.items.map((item) => (
                  <li key={item}>{inline(item)}</li>
                ))}
              </ul>
              <p>{t.summaryNote}</p>
            </aside>
            <p className="lg-meta">
              {t.founded} {date(site.foundedOn)}. {t.language}
            </p>
            {doc.sections.map((section, index) => {
              let clause = 0;
              return (
                <section key={section.id} className="lg-section" id={section.id} aria-labelledby={`${section.id}-title`}>
                  <h2 id={`${section.id}-title`}>
                    <span>{index + 1}</span>
                    {section.title}
                  </h2>
                  {section.gist ? <p className="lg-gist">{section.gist}</p> : null}
                  {section.blocks.map((item, position) => {
                    if (typeof item === "string") clause += 1;
                    return block(item, position, index + 1, clause);
                  })}
                  {key === "privacy" && section.id === "cookies" ? <CookieButton className="btn btn-sm lg-cookies" /> : null}
                </section>
              );
            })}
            <p className="lg-dates">
              {first !== LEGAL_VERSION ? (
                <>
                  {t.first} {date(first)}.{" "}
                </>
              ) : null}
              {t.updated} {date(LEGAL_VERSION)}.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
