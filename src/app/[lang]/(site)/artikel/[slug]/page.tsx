import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { legalInline } from "@/components/legal/inline";
import "@/components/legal/legal.css";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { ProfileToc } from "@/components/ProfileToc";
import { SectionHead } from "@/components/SectionHead";
import { WorkCard } from "@/components/WorkCard";
import { articlePath, articles, ARTICLES_ROOT, getArticle } from "@/content/articles";
import type { ArticleBlock } from "@/content/articles";
import { getServiceFor } from "@/content/services";
import { site } from "@/content/site";
import { toolPath, toolsForArticle } from "@/content/tools";
import { workList } from "@/content/work";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta, shareImages } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

const text = {
  en: {
    crumb: "Articles",
    contents: "Contents",
    by: "Written by",
    updated: "updated",
    faq: "Questions",
    faqTitle: "Also asked.",
    sources: "Sources",
    tool: "Do it right away",
    service: "If you would rather have it done",
    demo: "Demo",
    demoTitle: "The same idea, running.",
    demoSub: "Concept projects for fictional businesses. Open them and try.",
    others: "Read next",
    othersTitle: "Other questions, answered.",
    all: "All articles",
    band: "Prefer to hand this over?",
    bandEm: "See the price first.",
    bandSub: "Every package and single service has a published price. Pick what you need and see the total before you talk to anyone.",
    bandCta: "Build my package",
  },
  id: {
    crumb: "Artikel",
    contents: "Daftar isi",
    by: "Ditulis oleh",
    updated: "diperbarui",
    faq: "Pertanyaan",
    faqTitle: "Yang juga ditanyakan.",
    sources: "Sumber",
    tool: "Langsung kerjakan di sini",
    service: "Kalau lebih suka dikerjakan orang lain",
    demo: "Demo",
    demoTitle: "Ide yang sama, sudah berjalan.",
    demoSub: "Proyek konsep untuk bisnis fiktif. Silakan dibuka dan dicoba.",
    others: "Baca berikutnya",
    othersTitle: "Pertanyaan lain yang sudah dijawab.",
    all: "Semua artikel",
    band: "Lebih suka terima beres?",
    bandEm: "Lihat harganya dulu.",
    bandSub: "Semua paket dan layanan satuan punya harga yang terbuka. Pilih yang dibutuhkan dan lihat totalnya sebelum bicara dengan siapa pun.",
    bandCta: "Susun paket saya",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  const lang = await getLang();
  const meta = pageMeta({ title: article[lang].title, description: article[lang].description, path: articlePath(article.slug), lang });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: article.published, modifiedTime: article.updated } };
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const lang = await getLang();
  const t = text[lang];
  const words = article[lang];
  const to = (path: string) => localize(lang, path);
  const url = `${site.url}${to(articlePath(article.slug))}`;
  const service = getServiceFor(lang, article.service);
  const projects = workList(lang).filter((item) => article.work.includes(item.slug));
  const handy = toolsForArticle(article.slug);
  const position = articles.indexOf(article);
  const next = [1, 2, 3].map((step) => articles[(position + step) % articles.length]!);
  const long = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" });

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: words.title,
        description: words.description,
        url,
        mainEntityOfPage: url,
        inLanguage: lang,
        datePublished: article.published,
        dateModified: article.updated,
        image: shareImages(lang).map((image) => `${site.url}${image.url}`),
        author: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name, url: site.url },
        publisher: { "@id": `${site.url}/#organization` },
        ...(article.sources.length ? { citation: article.sources.map((source) => source.href) } : {}),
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

      <PageHero
        crumbs={[{ href: ARTICLES_ROOT, label: t.crumb }, { label: words.title }]}
        eyebrow={t.crumb}
        title={
          <>
            {words.headline.lead} <em>{words.headline.em}</em>
          </>
        }
        lead={words.intro}
      >
        <p className="lg-meta reveal" data-delay="3">
          {t.by} <Link href={to("/profile")}>{site.name}</Link>, {t.updated} <time dateTime={article.updated}>{long.format(new Date(article.updated))}</time>
        </p>
      </PageHero>

      <section className="section pf">
        <div className="wrap pf-layout">
          <ProfileToc title={t.contents} items={words.sections.map((section, index) => ({ id: `s${index + 1}`, label: section.title }))} />
          <article className="pf-article article-body">
            {handy.length ? (
              <aside className="lg-summary article-tool">
                <h2>{t.tool}</h2>
                {handy.map((tool) => (
                  <p key={tool.slug}>
                    <Link href={to(toolPath(tool.slug))}>{tool[lang].name}</Link>. {tool[lang].card}
                  </p>
                ))}
              </aside>
            ) : null}
            {words.sections.map((section, index) => (
              <section key={section.title} className="lg-section" id={`s${index + 1}`} aria-labelledby={`s${index + 1}-title`}>
                <h2 id={`s${index + 1}-title`}>
                  <span>{index + 1}</span>
                  {section.title}
                </h2>
                {section.blocks.map(block)}
              </section>
            ))}
            {service ? (
              <aside className="lg-summary article-service">
                <h2>{t.service}</h2>
                <p>
                  <Link href={to(`/services/${service.slug}`)}>{service.name}</Link>. {service.summary}
                </p>
              </aside>
            ) : null}
            {article.sources.length ? (
              <p className="lg-dates">
                {t.sources}:{" "}
                {article.sources.map((source, index) => (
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
          </article>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead label={t.faq} id="faq-title" title={t.faqTitle} />
          <FaqList items={words.faqs} />
        </div>
      </section>

      {projects.length ? (
        <section className="section" aria-labelledby="demo-title">
          <div className="wrap">
            <SectionHead label={t.demo} id="demo-title" title={t.demoTitle}>
              {t.demoSub}
            </SectionHead>
            <div className="work-grid reveal">
              {projects.map((item) => (
                <WorkCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead
            label={t.others}
            id="others-title"
            title={t.othersTitle}
            aside={
              <Link className="text-link reveal" href={to(ARTICLES_ROOT)}>
                {t.all}
                <Icon name="arrow" />
              </Link>
            }
          />
          <div className="features reveal">
            {next.map((other) => (
              <div key={other.slug} className="feature">
                <h3 className="article-name">
                  <Link href={to(articlePath(other.slug))}>{other[lang].title}</Link>
                </h3>
                <p>{other[lang].description}</p>
              </div>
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
