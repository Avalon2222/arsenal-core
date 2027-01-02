import { CtaBand } from "./CtaBand";
import { Price, PriceText } from "./Currency";
import { FaqList, FaqSchema } from "./Faq";
import { Icon } from "./Icon";
import { Link } from "./Link";
import { PageHero } from "./PageHero";
import { Bundles, PackageCards } from "./Pricing";
import { SectionHead } from "./SectionHead";
import { ServiceCard } from "./ServiceCard";
import { WorkCard } from "./WorkCard";
import type { LocalPage, LocalText } from "@/content/local";
import { BUNDLES, currencyOf, launchOf, SINGLE, VIDEO } from "@/content/pricing";
import { getServiceFor, servicesFor } from "@/content/services";
import { site, whatsappLink } from "@/content/site";
import { workList } from "@/content/work";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

/** One of a family of landing pages: the Bekasi pages, the Cirebon pages and the pages per kind of business. */
type Props = {
  lang: Lang;
  slug: string;
  /** The words of a page in the family, by slug. The empty slug is its overview. */
  textOf: (slug: string) => LocalText;
  pathOf: (slug: string) => string;
  slugs: string[];
  work: string[];
  prices: LocalPage["prices"];
  service?: string;
  /** Where and how we meet, when it differs from the usual. */
  meet?: string;
  /** Places served, for structured data. */
  areaServed: object | object[];
  /** Heading of the block that links to the other pages. */
  othersLabel: string;
  othersTitle: string;
  /** A link from that block to the other family. */
  othersLink: { href: string; label: string };
};

const text = {
  en: {
    whatsapp: "Chat on WhatsApp",
    prices: "See the prices",
    hello: (topic: string) => `Hello ${site.name}, I found your page about ${topic} and would like to ask about a project.`,
    based: "Studio",
    basedValue: "Bekasi",
    from: "Launch price",
    fromValue: "From",
    meet: "Meetings",
    meetValue: "By appointment",
    reply: "Reply",
    replyValue: "One working day",
    pricesLabel: "Prices",
    pricesTitle: "The same published price for everyone.",
    pricesSub: "No special quote after we hear what you do. The blueprint repeats the figure in writing before work starts.",
    fullService: "Everything in this service",
    demoLabel: "Demos",
    faqLabel: "Questions",
    faqTitle: "Asked before starting.",
    servicesLabel: "Services",
    servicesTitle: "Everything we make, on its own page.",
    bandTitle: "Tell us about the business.",
    bandEm: "We will say what it needs.",
    bandSub: "Pick a package yourself, or describe the problem and let us suggest the smallest thing that solves it.",
    bandCta: "Build my package",
  },
  id: {
    whatsapp: "Chat di WhatsApp",
    prices: "Lihat harganya",
    hello: (topic: string) => `Halo ${site.name}, saya dari halaman ${topic} dan mau tanya soal proyek.`,
    based: "Studio",
    basedValue: "Bekasi",
    from: "Harga launching",
    fromValue: "Mulai",
    meet: "Bertemu",
    meetValue: "Dengan janji",
    reply: "Balasan",
    replyValue: "Satu hari kerja",
    pricesLabel: "Harga",
    pricesTitle: "Harga yang sama untuk semua orang.",
    pricesSub: "Tidak ada harga khusus setelah kami tahu jenis usaha Anda. Blueprint mengulang angkanya secara tertulis sebelum pekerjaan dimulai.",
    fullService: "Isi lengkap layanan ini",
    demoLabel: "Demo",
    faqLabel: "Pertanyaan",
    faqTitle: "Yang ditanyakan sebelum mulai.",
    servicesLabel: "Layanan",
    servicesTitle: "Semua yang kami buat, dengan halamannya sendiri.",
    bandTitle: "Ceritakan usahanya.",
    bandEm: "Kami sebutkan apa yang dibutuhkan.",
    bandSub: "Pilih paketnya sendiri, atau ceritakan masalahnya dan kami sarankan solusi terkecil yang menyelesaikannya.",
    bandCta: "Susun paket saya",
  },
};

export function Landing({ lang, slug, textOf, pathOf, slugs, work, prices, service: serviceSlug, meet, areaServed, othersLabel, othersTitle, othersLink }: Props) {
  const t = text[lang];
  const words = textOf(slug);
  const to = (path: string) => localize(lang, path);
  const service = serviceSlug ? getServiceFor(lang, serviceSlug) : undefined;
  const priced = prices === "bundles" ? undefined : getServiceFor(lang, prices);
  const from = launchOf(prices === "bundles" ? BUNDLES[0]!.price : prices === "promo-videos" ? VIDEO.one.price : SINGLE[prices]);
  const projects = work.flatMap((id) => workList(lang).filter((item) => item.slug === id));
  const chat = whatsappLink(lang, t.hello(words.crumb));
  const url = `${site.url}${to(pathOf(slug))}`;
  let number = 0;
  const next = () => String((number += 1)).padStart(2, "0");

  const crumbs = [{ name: lang === "id" ? "Beranda" : "Home", path: "/" }, { name: textOf("").crumb, path: pathOf("") }, ...(slug ? [{ name: words.crumb, path: pathOf(slug) }] : [])];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${words.headline.lead} ${words.headline.em}`,
        serviceType: service?.name ?? servicesFor(lang).map((item) => item.name),
        description: words.intro,
        url,
        provider: { "@id": `${site.url}/#organization` },
        areaServed,
        offers: { "@type": "Offer", price: from[currencyOf(lang)], priceCurrency: currencyOf(lang), url: `${url}#harga` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: `${site.url}${crumb.path === "/" ? to("/").replace(/^\/$/, "") : to(crumb.path)}` })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <FaqSchema items={words.faqs} lang={lang} />

      <PageHero
        crumbs={slug ? [{ href: pathOf(""), label: textOf("").crumb }, { label: words.crumb }] : [{ label: words.crumb }]}
        eyebrow={service?.name ?? words.crumb}
        title={
          <>
            {words.headline.lead} <em>{words.headline.em}</em>
          </>
        }
        lead={words.intro}
      >
        <div className="cta-row reveal" data-delay="3">
          <a className="btn btn-primary" href={chat} target="_blank" rel="noopener">
            <Icon name="whatsapp" />
            {t.whatsapp}
          </a>
          <a className="btn" href="#harga">
            {t.prices}
            <Icon name="arrow-down" />
          </a>
        </div>
        <dl className="meta-row reveal" data-delay="4">
          <div>
            <dt>{t.based}</dt>
            <dd>{t.basedValue}</dd>
          </div>
          <div>
            <dt>{t.from}</dt>
            <dd>
              {t.fromValue} <Price of={from} />
            </dd>
          </div>
          <div>
            <dt>{t.meet}</dt>
            <dd>{meet ?? t.meetValue}</dd>
          </div>
          <div>
            <dt>{t.reply}</dt>
            <dd>{t.replyValue}</dd>
          </div>
        </dl>
      </PageHero>

      <section className="section" aria-labelledby="uses-title">
        <div className="wrap">
          <SectionHead number={next()} label={words.uses.label} id="uses-title" title={words.uses.title}>
            {words.uses.sub}
          </SectionHead>
          <div className="features reveal">
            {words.uses.items.map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="guide-title">
        <div className="wrap split">
          <SectionHead number={next()} label={words.guide.label} id="guide-title" title={words.guide.title}>
            {words.guide.sub}
          </SectionHead>
          <ol className="fit reveal">
            {words.guide.items.map((item, index) => (
              <li key={item}>
                <span aria-hidden="true">{index + 1}</span>
                <span>
                  <PriceText>{item}</PriceText>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {words.market ? (
        <section className="section" aria-labelledby="market-title">
          <div className="wrap">
            <SectionHead number={next()} label={words.market.label} id="market-title" title={words.market.title}>
              {words.market.sub}
            </SectionHead>
            <div className="pf-table-wrap reveal">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th scope="col">{words.market.columns.what}</th>
                    <th scope="col">{words.market.columns.others}</th>
                    <th scope="col">{words.market.columns.ours}</th>
                  </tr>
                </thead>
                <tbody>
                  {words.market.rows.map((row) => {
                    const [before, after] = row.ours.split("{from}");
                    return (
                      <tr key={row.what}>
                        <th scope="row">{row.what}</th>
                        <td data-label={words.market!.columns.others}>{row.others}</td>
                        <td data-label={words.market!.columns.ours}>
                          {after === undefined ? (
                            row.ours
                          ) : (
                            <span>
                              {before}
                              <Price of={from} />
                              {after}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="market-note">{words.market.note}</p>
          </div>
        </section>
      ) : null}

      <section className={`section${words.market ? " section-alt" : ""}`} id="harga" aria-labelledby="prices-title">
        <div className="wrap">
          <SectionHead
            number={next()}
            label={t.pricesLabel}
            id="prices-title"
            title={t.pricesTitle}
            aside={
              service ? (
                <Link className="text-link reveal" href={to(`/services/${service.slug}`)}>
                  {t.fullService}
                  <Icon name="arrow" />
                </Link>
              ) : undefined
            }
          >
            {t.pricesSub}
          </SectionHead>
          {priced ? <PackageCards service={priced} note videosOnly /> : <Bundles />}
        </div>
      </section>

      {projects.length ? (
        <section className={`section${words.market ? "" : " section-alt"}`} aria-labelledby="demo-title">
          <div className="wrap">
            <SectionHead number={next()} label={t.demoLabel} id="demo-title" title={words.workTitle}>
              {words.workSub}
            </SectionHead>
            <div className="work-grid reveal">
              {projects.map((item) => (
                <WorkCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`section${Boolean(projects.length) === Boolean(words.market) ? " section-alt" : ""}`} aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number={next()} label={t.faqLabel} id="faq-title" title={t.faqTitle} />
          <FaqList items={words.faqs} />
        </div>
      </section>

      {slug ? null : (
        <section className="section section-alt" aria-labelledby="services-title">
          <div className="wrap">
            <SectionHead number={next()} label={t.servicesLabel} id="services-title" title={t.servicesTitle} />
            <div className="svc-grid seven">
              {servicesFor(lang).map((item, index) => (
                <ServiceCard key={item.slug} service={item} delay={index % 4} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead
            label={othersLabel}
            id="others-title"
            title={othersTitle}
            aside={
              <Link className="text-link reveal" href={to(othersLink.href)}>
                {othersLink.label}
                <Icon name="arrow" />
              </Link>
            }
          />
          <div className="features reveal">
            {slugs
              .filter((other) => other !== slug)
              .map((other) => {
                const card = textOf(other);
                return (
                  <div key={other} className="feature">
                    <h3>
                      <Link className="text-link" href={to(pathOf(other))}>
                        {card.crumb}
                        <Icon name="arrow" />
                      </Link>
                    </h3>
                    <p>{card.card}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      <CtaBand
        href="/build"
        cta={t.bandCta}
        title={
          <>
            {t.bandTitle} <em>{t.bandEm}</em>
          </>
        }
      >
        {t.bandSub}
      </CtaBand>
    </>
  );
}
