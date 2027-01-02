import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { articlePath, articles, ARTICLES_ROOT } from "@/content/articles";
import { BEKASI_ROOT } from "@/content/bekasi";
import { nichePath } from "@/content/niche";
import { site } from "@/content/site";
import { toolsText, TOOLS_ROOT } from "@/content/tools";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    crumb: "Articles",
    title: "Articles on Websites, Google & WhatsApp for Business",
    description: "Practical guides for business owners in Indonesia: appearing on Google, WhatsApp chatbots, sales reports in Excel, domains, reviews and promo videos.",
    lead: "Questions we hear from business owners,",
    em: "answered in full.",
    intro: "Every article can be followed without hiring anyone. Where something is easier with help, we say so, and link to the price.",
    list: "All articles",
    cost: "What a website costs",
    local: "The studio in Bekasi",
    band: "Did not find your question?",
    bandEm: "Ask us directly.",
    bandSub: "Describe the problem in your own words. A founder answers within one working day.",
    bandCta: "Send a question",
  },
  id: {
    crumb: "Artikel",
    title: "Artikel Website, Google & WhatsApp untuk Usaha",
    description: "Panduan praktis untuk pemilik usaha: cara muncul di Google, chatbot WhatsApp, laporan penjualan Excel, syarat domain, balasan review, dan video promosi.",
    lead: "Pertanyaan yang sering muncul dari pemilik usaha,",
    em: "dijawab sampai tuntas.",
    intro: "Semua artikel bisa diikuti tanpa menyewa siapa pun. Kalau ada bagian yang lebih mudah dengan bantuan, kami sebutkan dan arahkan ke harganya.",
    list: "Semua artikel",
    cost: "Rincian biaya website",
    local: "Website developer di Bekasi",
    band: "Pertanyaan Anda belum ada?",
    bandEm: "Tanyakan langsung.",
    bandSub: "Ceritakan masalahnya dengan kata-kata Anda sendiri. Founder membalas dalam satu hari kerja.",
    bandCta: "Kirim pertanyaan",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: ARTICLES_ROOT, lang });
}

export default async function ArticlesPage() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.title,
    description: t.description,
    url: `${site.url}${to(ARTICLES_ROOT)}`,
    inLanguage: lang,
    publisher: { "@id": `${site.url}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({ "@type": "ListItem", position: index + 1, name: article[lang].title, url: `${site.url}${to(articlePath(article.slug))}` })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <PageHero
        crumbs={[{ label: t.crumb }]}
        eyebrow={t.crumb}
        title={
          <>
            {t.lead} <em>{t.em}</em>
          </>
        }
        lead={t.intro}
      >
        <div className="cta-row reveal" data-delay="3">
          <Link className="btn" href={to(nichePath("biaya"))}>
            {t.cost}
            <Icon name="arrow" />
          </Link>
          <Link className="btn" href={to(TOOLS_ROOT)}>
            {toolsText(lang).crumb}
            <Icon name="arrow" />
          </Link>
          <Link className="btn" href={to(BEKASI_ROOT)}>
            {t.local}
            <Icon name="arrow" />
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-label={t.list}>
        <div className="wrap">
          <div className="features reveal">
            {articles.map((article) => (
              <div key={article.slug} className="feature">
                <h2 className="article-name">
                  <Link href={to(articlePath(article.slug))}>{article[lang].title}</Link>
                </h2>
                <p>{article[lang].description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        href="/#contact"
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
