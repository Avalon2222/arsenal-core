import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Price, PriceText } from "@/components/Currency";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { Bundles, PackageCards } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { WorkCard } from "@/components/WorkCard";
import { getLocalPage, LOCAL_ROOT, localFrom, localPages, localPath, localText } from "@/content/local";
import { BUNDLES, currencyOf, launchOf, SINGLE, VIDEO } from "@/content/pricing";
import { getServiceFor, servicesFor } from "@/content/services";
import { site, whatsappLink } from "@/content/site";
import { workList } from "@/content/work";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ page?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return localPages.map((page) => ({ page: page.slug ? [page.slug] : [] }));
}

const text = {
  en: {
    whatsapp: "Chat on WhatsApp",
    prices: "See the prices",
    hello: (topic: string) => `Hello ${site.name}, I found your Cirebon page (${topic}) and would like to ask about a project.`,
    based: "Studio",
    basedValue: "Cirebon",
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
    othersLabel: "Cirebon and nearby",
    othersTitle: "More for businesses in this region.",
    bandTitle: "Tell us about the business.",
    bandEm: "We will say what it needs.",
    bandSub: "Pick a package yourself, or describe the problem and let us suggest the smallest thing that solves it.",
    bandCta: "Build my package",
  },
  id: {
    whatsapp: "Chat di WhatsApp",
    prices: "Lihat harganya",
    hello: (topic: string) => `Halo ${site.name}, saya dari halaman Cirebon (${topic}) dan mau tanya soal proyek.`,
    based: "Studio",
    basedValue: "Cirebon",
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
    othersLabel: "Cirebon dan sekitarnya",
    othersTitle: "Halaman lain untuk usaha di daerah ini.",
    bandTitle: "Ceritakan usahanya.",
    bandEm: "Kami sebutkan apa yang dibutuhkan.",
    bandSub: "Pilih paketnya sendiri, atau ceritakan masalahnya dan kami sarankan solusi terkecil yang menyelesaikannya.",
    bandCta: "Susun paket saya",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).page?.join("/") ?? "";
  const page = getLocalPage(slug);
  if (!page) return {};
  const lang = await getLang();
  const words = localText(lang, slug);
  const from = localFrom(page, lang, currencyOf(lang));
  return pageMeta({ title: words.title.replace("{from}", from), description: words.description.replace("{from}", from), path: localPath(slug), lang });
}

export default async function LocalPage({ params }: Props) {
  const slug = (await params).page?.join("/") ?? "";
  const page = getLocalPage(slug);
  if (!page) notFound();
  const lang = await getLang();
  const t = text[lang];
  const words = localText(lang, slug);
  const to = (path: string) => localize(lang, path);
  const service = page.service ? getServiceFor(lang, page.service) : undefined;
  const priced = page.prices === "bundles" ? undefined : getServiceFor(lang, page.prices);
  const from = launchOf(page.prices === "bundles" ? BUNDLES[0]!.price : page.prices === "promo-videos" ? VIDEO.one.price : SINGLE[page.prices]);
  const projects = page.work.flatMap((id) => workList(lang).filter((item) => item.slug === id));
  const chat = whatsappLink(lang, t.hello(words.crumb));
  const url = `${site.url}${to(localPath(slug))}`;
  let number = 0;
  const next = () => String((number += 1)).padStart(2, "0");

  const crumbs = [{ name: lang === "id" ? "Beranda" : "Home", path: "/" }, { name: localText(lang, "").crumb, path: LOCAL_ROOT }, ...(slug ? [{ name: words.crumb, path: localPath(slug) }] : [])];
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
        areaServed: page.areas.map((name) => ({ "@type": "AdministrativeArea", name, containedInPlace: { "@type": "AdministrativeArea", name: "Jawa Barat" } })),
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
        crumbs={slug ? [{ href: LOCAL_ROOT, label: localText(lang, "").crumb }, { label: words.crumb }] : [{ label: words.crumb }]}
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
            <dd>{t.meetValue}</dd>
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

      <section className="section" id="harga" aria-labelledby="prices-title">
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
          {priced ? <PackageCards service={priced} note /> : <Bundles />}
        </div>
      </section>

      {projects.length ? (
        <section className="section section-alt" aria-labelledby="demo-title">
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

      <section className={`section${projects.length ? "" : " section-alt"}`} aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number={next()} label={t.faqLabel} id="faq-title" title={t.faqTitle} />
          <FaqList items={words.faqs} />
        </div>
      </section>

      {slug ? null : (
        <section className="section section-alt" aria-labelledby="services-title">
          <div className="wrap">
            <SectionHead number={next()} label={t.servicesLabel} id="services-title" title={t.servicesTitle} />
            <div className="svc-grid">
              {servicesFor(lang).map((item, index) => (
                <ServiceCard key={item.slug} service={item} delay={index % 3} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead label={t.othersLabel} id="others-title" title={t.othersTitle} />
          <div className="features reveal">
            {localPages
              .filter((other) => other.slug !== slug)
              .map((other) => {
                const card = localText(lang, other.slug);
                return (
                  <div key={other.slug} className="feature">
                    <h3>
                      <Link className="text-link" href={to(localPath(other.slug))}>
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
