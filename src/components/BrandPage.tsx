import type { Metadata } from "next";
import { brandPath, brands, BRANDS_UPDATED, getBrand } from "@/content/brands";
import type { BrandSlug } from "@/content/brands";
import { site } from "@/content/site";
import { foundersFor } from "@/content/team";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { FaqList, FaqSchema } from "./Faq";
import { Icon } from "./Icon";
import { Link } from "./Link";
import { PageHero } from "./PageHero";
import "./brand.css";

const text = {
  en: { eyebrow: "The ADFA group", accounts: "Official accounts", site: "Website", visit: "Open the library", family: "The rest of the group", studio: "Digital studio for websites, AI and workflow optimization", faq: "Short answers" },
  id: { eyebrow: "Grup ADFA", accounts: "Akun resmi", site: "Situs", visit: "Buka perpustakaannya", family: "Brand lain di grup ini", studio: "Studio digital untuk website, AI, dan workflow optimization", faq: "Jawaban singkat" },
};

const cardImage = (slug: BrandSlug, name: string) => [{ url: `/brands/${slug}-card.png`, width: 1200, height: 630, type: "image/png", alt: name }];

export async function brandMeta(slug: BrandSlug): Promise<Metadata> {
  const lang = await getLang();
  const brand = getBrand(slug);
  const meta = pageMeta({ title: brand[lang].title, description: brand[lang].description, path: brandPath(slug), lang });
  const images = cardImage(slug, brand.name);
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } };
}

const organizationId = (slug: BrandSlug) => `${site.url}${brandPath(slug)}#organization`;

/** Tells search engines that this name, this page and these accounts are one and the same. */
function schema(slug: BrandSlug, lang: Lang) {
  const brand = getBrand(slug);
  const url = `${site.url}${localize(lang, brandPath(slug))}`;
  const parent = slug === "adfa-main-capital";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${url}#page`,
        url,
        name: brand[lang].title,
        description: brand[lang].description,
        inLanguage: lang,
        dateModified: BRANDS_UPDATED,
        isPartOf: { "@id": `${site.url}/#website` },
        mainEntity: { "@id": organizationId(slug) },
      },
      {
        "@type": "Organization",
        "@id": organizationId(slug),
        name: brand.name,
        alternateName: brand.accounts[0]!.handle.slice(1),
        url: brand.site?.en ?? `${site.url}${brandPath(slug)}`,
        description: brand[lang].description,
        logo: `${site.url}/brands/${slug}.svg`,
        founder: foundersFor(lang).map((founder) => ({ "@type": "Person", name: founder.name })),
        sameAs: brand.accounts.map((account) => account.href),
        ...(parent
          ? { subOrganization: [{ "@id": `${site.url}/#organization` }, ...brands.filter((other) => other.slug !== slug).map((other) => ({ "@type": "Organization", "@id": organizationId(other.slug), name: other.name, url: `${site.url}${brandPath(other.slug)}` }))] }
          : { parentOrganization: { "@type": "Organization", "@id": organizationId("adfa-main-capital"), name: getBrand("adfa-main-capital").name, url: `${site.url}${brandPath("adfa-main-capital")}` } }),
      },
    ],
  };
}

export async function BrandPage({ slug }: { slug: BrandSlug }) {
  const lang = await getLang();
  const t = text[lang];
  const brand = getBrand(slug);
  const words = brand[lang];
  const family = [
    { href: "/", name: site.name, short: t.studio },
    ...brands.filter((other) => other.slug !== slug).map((other) => ({ href: brandPath(other.slug), name: other.name, short: other[lang].short })),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(slug, lang)).replace(/</g, "\\u003c") }} />
      <FaqSchema items={words.faqs} lang={lang} />
      <PageHero
        crumbs={[{ label: brand.name }]}
        eyebrow={t.eyebrow}
        title={
          <>
            {brand.name}, <em>{words.h1em}</em>
          </>
        }
        lead={words.lead}
      >
        <div className="cta-row reveal" data-delay="3">
          {brand.site ? (
            <a className="btn btn-primary" href={brand.site[lang]}>
              {t.visit}
              <Icon name="arrow" />
            </a>
          ) : null}
          {brand.accounts.map((account) => (
            <a key={account.kind} className="btn" href={account.href} target="_blank" rel="noopener">
              <Icon name={account.kind} />
              {account.label} {account.handle}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="section" aria-labelledby="brand-about">
        <div className="wrap brand-page">
          <img className="brand-page-mark" src={`/brands/${slug}.svg`} alt={`Logo ${brand.name}`} width={320} height={320} />
          <div className="brand-page-text">
            <h2 id="brand-about">{words.aboutTitle}</h2>
            {words.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <h3>{t.accounts}</h3>
            <ul>
              {brand.site ? (
                <li>
                  {t.site}: <a href={brand.site[lang]}>{brand.site[lang].replace("https://", "")}</a>
                </li>
              ) : null}
              {brand.accounts.map((account) => (
                <li key={account.kind}>
                  {account.label}:{" "}
                  <a href={account.href} target="_blank" rel="noopener">
                    {account.href.replace(/^https:\/\/(www\.)?|\/$/g, "")}
                  </a>
                </li>
              ))}
            </ul>
            <h3>{t.family}</h3>
            <ul>
              {family.map((item) => (
                <li key={item.href}>
                  <Link href={localize(lang, item.href)}>{item.name}</Link>. {item.short}.
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="brand-faq">
        <div className="wrap">
          <h2 id="brand-faq" className="brand-page-faq">
            {t.faq}
          </h2>
          <FaqList items={words.faqs} />
        </div>
      </section>
    </>
  );
}
