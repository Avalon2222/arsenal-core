import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { legalInline } from "@/components/legal/inline";
import "@/components/legal/legal.css";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolForm } from "@/components/tools/ToolForm";
import { articlePath, getArticle } from "@/content/articles";
import type { ArticleBlock } from "@/content/articles";
import { getServiceFor } from "@/content/services";
import { site } from "@/content/site";
import { getTool, toolPath, tools, toolsText, TOOLS_ROOT } from "@/content/tools";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

const text = {
  en: {
    note: "Free, without an account. What you type stays on your device.",
    how: "How to use it",
    howTitle: "Three steps, a minute or so.",
    about: "Good to know",
    aboutTitle: "The details behind it.",
    service: "If it has to run by itself",
    faq: "Questions",
    faqTitle: "Also asked.",
    sources: "Sources",
    read: "Read more",
    others: "More free tools",
    othersTitle: "Also handy for your business.",
    all: "All tools",
    band: "Need this inside your own website?",
    bandEm: "We build it with your brand.",
    bandSub: "From one form to a whole system for orders and invoices. Every price is published, and you see the total before you talk to anyone.",
    bandCta: "Build my package",
  },
  id: {
    note: "Gratis, tanpa akun. Yang Anda ketik tetap di perangkat Anda.",
    how: "Cara pakai",
    howTitle: "Tiga langkah, sekitar satu menit.",
    about: "Perlu diketahui",
    aboutTitle: "Penjelasan di baliknya.",
    service: "Kalau ingin berjalan sendiri",
    faq: "Pertanyaan",
    faqTitle: "Yang juga ditanyakan.",
    sources: "Sumber",
    read: "Baca juga",
    others: "Alat gratis lain",
    othersTitle: "Berguna juga untuk usaha Anda.",
    all: "Semua alat",
    band: "Butuh yang seperti ini di website sendiri?",
    bandEm: "Kami buatkan dengan brand Anda.",
    bandSub: "Dari satu formulir sampai sistem pesanan dan invoice. Semua harga tertera, dan totalnya terlihat sebelum Anda bicara dengan siapa pun.",
    bandCta: "Susun paket saya",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) return {};
  const lang = await getLang();
  return pageMeta({ title: tool[lang].title, description: tool[lang].description, path: toolPath(tool.slug), lang });
}

export default async function ToolPage({ params }: Props) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const lang = await getLang();
  const t = text[lang];
  const words = tool[lang];
  const root = toolsText(lang);
  const to = (path: string) => localize(lang, path);
  const url = `${site.url}${to(toolPath(tool.slug))}`;
  const service = getServiceFor(lang, tool.service);
  const reading = tool.articles.map((slug) => getArticle(slug)).filter((article) => article !== undefined);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: words.name,
        headline: words.title,
        description: words.description,
        url,
        inLanguage: lang,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: lang === "id" ? "IDR" : "USD" },
        dateModified: tool.updated,
        creator: { "@id": `${site.url}/#organization` },
        publisher: { "@id": `${site.url}/#organization` },
      },
    ],
  };

  const block = (item: ArticleBlock, index: number) =>
    typeof item === "string" ? (
      <p key={index}>{legalInline(item, lang)}</p>
    ) : (
      <ul key={index}>
        {item.list.map((entry) => (
          <li key={entry}>{legalInline(entry, lang)}</li>
        ))}
      </ul>
    );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <FaqSchema items={words.faqs} lang={lang} />

      <div className="tl-hero">
        <PageHero
          crumbs={[{ href: TOOLS_ROOT, label: root.crumb }, { label: words.name }]}
          eyebrow={root.crumb}
          title={
            <>
              {words.headline.lead} <em>{words.headline.em}</em>
            </>
          }
          lead={words.intro}
        >
          <p className="tl-note reveal" data-delay="3">
            <Icon name="lock" />
            {t.note}
          </p>
        </PageHero>
      </div>

      <section className="tl-section" aria-label={words.name}>
        <div className="wrap">
          <ToolForm slug={tool.slug} />
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="how-title">
        <div className="wrap">
          <SectionHead label={t.how} id="how-title" title={t.howTitle} />
          <ol className="tl-steps reveal">
            {words.steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="about-title">
        <div className="wrap split">
          <SectionHead label={t.about} id="about-title" title={t.aboutTitle} />
          <div className="pf-article article-body">
            {words.sections.map((section) => (
              <section key={section.title} className="lg-section">
                <h3 className="tl-h3">{section.title}</h3>
                {section.blocks.map(block)}
              </section>
            ))}
            {service ? (
              <aside className="lg-summary article-service">
                <h3>{t.service}</h3>
                <p>
                  <Link href={to(`/services/${service.slug}`)}>{service.name}</Link>. {service.summary}
                </p>
              </aside>
            ) : null}
            {tool.sources.length ? (
              <p className="lg-dates">
                {t.sources}:{" "}
                {tool.sources.map((source, index) => (
                  <span key={source.href}>
                    {index ? "; " : ""}
                    <a href={source.href} target="_blank" rel="noopener">
                      {source.label}
                    </a>
                  </span>
                ))}
                .
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead label={t.faq} id="faq-title" title={t.faqTitle} />
          <div>
            <FaqList items={words.faqs} />
            <div className="tl-more">
              <p className="tl-label">{t.read}</p>
              {reading.map((article) => (
                <p key={article.slug}>
                  <Link className="text-link" href={to(articlePath(article.slug))}>
                    {article[lang].title}
                    <Icon name="arrow" />
                  </Link>
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead
            label={t.others}
            id="others-title"
            title={t.othersTitle}
            aside={
              <Link className="text-link reveal" href={to(TOOLS_ROOT)}>
                {t.all}
                <Icon name="arrow" />
              </Link>
            }
          />
          <div className="tl-list reveal">
            {tools
              .filter((other) => other.slug !== tool.slug)
              .map((other) => (
                <ToolCard key={other.slug} tool={other} lang={lang} />
              ))}
          </div>
        </div>
      </section>

      <CtaBand
        href="/build"
        cta={t.bandCta}
        title={
          <>
            {t.band} <em>{t.bandEm}</em>
          </>
        }
      >
        {t.bandSub}
      </CtaBand>
    </>
  );
}
