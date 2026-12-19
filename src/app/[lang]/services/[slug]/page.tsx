import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatLauncher } from "@/components/ChatLauncher";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PackageCards } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { WorkCard } from "@/components/WorkCard";
import { getServiceFor, services, servicesFor, startingPrice } from "@/content/services";
import { site } from "@/content/site";
import { relatedWork } from "@/content/work";
import { formatPrice } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

const text = {
  en: {
    services: "Services",
    startCare: "Start a care plan",
    start: "Start a project",
    seePackages: "See packages",
    plansFrom: "Plans from",
    startsFrom: "Starts from",
    mo: " / mo",
    commitment: "Commitment",
    delivery: "Delivery",
    pricing: "Pricing",
    flat: "Flat monthly fee",
    fixed: "Fixed, in writing",
    ownership: "Ownership",
    yours: "100% yours",
    getLabel: "What you get",
    demoLabel: "Live demo",
    demoTitle: "You are already",
    demoEm: "talking to one.",
    demoText:
      "The Quartermaster on this site is the product. It answers from our price list and policies, replies in two languages, and admits it when a question is outside what it knows. Yours would do the same with your information.",
    demoAsks: ["How much is a WhatsApp chatbot?", "Berapa lama bikin chatbot?", "What is the capital of France?"],
    fitLabel: "Good fit",
    fitTitle: "This is for you if…",
    fitSub: "Not sure it applies? Describe your situation in the brief and we will tell you honestly.",
    plans: "Plans",
    packages: "Packages",
    plansTitle: "Three plans, billed monthly.",
    packagesTitle: "Three sizes, fixed prices.",
    plansSub: `Cancel with ${site.terms.carePlanNotice}' notice. Everything stays in your accounts either way.`,
    packagesSub: "Prices start from the figure shown and are confirmed in your blueprint before work begins. Need something in between? We quote that too.",
    note: "All prices in Indonesian rupiah. Third-party costs such as a domain, paid hosting or AI usage are billed at cost.",
    compareAll: "Compare all services",
    processLabel: "Process",
    processTitle: "How it goes from brief to launch.",
    processSub: "The clock on every delivery time starts when you approve the blueprint.",
    practice: "In practice",
    keepRunning: "Products we keep running.",
    builtBefore: "We have built this before.",
    allWork: "All work",
    keepSub: "These products refresh themselves around the clock without anyone touching them. Your site gets the same attention.",
    builtSub: "Our founders' own products, live and open to inspect.",
    builtSubConcept: "A concept project for a business like yours, plus our founders' own products. All live and open to inspect.",
    questions: "Questions",
    finePrint: (name: string) => `${name}: the fine print.`,
    also: "Also from the studio",
    pairs: "Pairs well with.",
    bandTitle: "Ready when you are.",
    bandEm: "A quote takes a day.",
    bandCare: "Tell us what needs looking after and we will recommend the plan that fits.",
    bandProject: "Send a short brief and get a fixed price and a delivery date back.",
  },
  id: {
    services: "Layanan",
    startCare: "Mulai paket perawatan",
    start: "Mulai proyek",
    seePackages: "Lihat paket",
    plansFrom: "Paket mulai",
    startsFrom: "Mulai dari",
    mo: " / bln",
    commitment: "Komitmen",
    delivery: "Pengerjaan",
    pricing: "Harga",
    flat: "Biaya bulanan tetap",
    fixed: "Tetap, tertulis",
    ownership: "Kepemilikan",
    yours: "100% milik Anda",
    getLabel: "Yang Anda dapat",
    demoLabel: "Demo live",
    demoTitle: "Anda sebenarnya sudah",
    demoEm: "ngobrol dengan salah satunya.",
    demoText:
      "Quartermaster di situs ini adalah produknya. Ia menjawab dari daftar harga dan kebijakan kami, membalas dalam dua bahasa, dan mengaku kalau pertanyaannya di luar pengetahuannya. Asisten Anda akan bekerja sama persis, dengan informasi bisnis Anda.",
    demoAsks: ["Berapa harga chatbot WhatsApp?", "How long does a chatbot take?", "Apa ibu kota Prancis?"],
    fitLabel: "Cocok untuk",
    fitTitle: "Ini untuk Anda kalau…",
    fitSub: "Belum yakin cocok? Ceritakan situasi Anda di brief, dan kami jawab dengan jujur.",
    plans: "Paket",
    packages: "Paket",
    plansTitle: "Tiga paket, ditagih bulanan.",
    packagesTitle: "Tiga ukuran, harga tetap.",
    plansSub: "Bisa dihentikan dengan pemberitahuan 30 hari. Semuanya tetap ada di akun Anda.",
    packagesSub: "Harga dimulai dari angka yang tertera dan dikonfirmasi di blueprint sebelum pekerjaan dimulai. Butuh yang di antaranya? Kami tetap kasih harga.",
    note: "Semua harga dalam rupiah. Biaya pihak ketiga seperti domain, hosting berbayar, atau pemakaian AI ditagih sesuai biaya asli.",
    compareAll: "Bandingkan semua layanan",
    processLabel: "Proses",
    processTitle: "Dari brief sampai launch.",
    processSub: "Hitungan waktu pengerjaan dimulai saat Anda menyetujui blueprint.",
    practice: "Dalam praktik",
    keepRunning: "Produk yang terus kami jalankan.",
    builtBefore: "Kami sudah pernah membangunnya.",
    allWork: "Semua karya",
    keepSub: "Produk-produk ini memperbarui dirinya sendiri 24 jam tanpa disentuh siapa pun. Situs Anda mendapat perhatian yang sama.",
    builtSub: "Produk milik para founder sendiri, live dan terbuka untuk diperiksa.",
    builtSubConcept: "Proyek konsep untuk bisnis seperti milik Anda, ditambah produk milik para founder sendiri. Semuanya live dan terbuka untuk diperiksa.",
    questions: "Pertanyaan",
    finePrint: (name: string) => `${name}: detail kecilnya.`,
    also: "Juga dari studio kami",
    pairs: "Cocok dipadukan dengan.",
    bandTitle: "Siap kapan pun Anda siap.",
    bandEm: "Penawaran cukup sehari.",
    bandCare: "Ceritakan apa yang perlu dirawat, dan kami rekomendasikan paket yang pas.",
    bandProject: "Kirim brief singkat, dan dapatkan harga tetap serta tanggal selesai.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const service = getServiceFor(lang, slug);
  if (!service) return {};
  return pageMeta({ title: service.name, description: `${service.tagline} ${service.summary}`, path: `/services/${service.slug}`, lang });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const service = getServiceFor(lang, slug);
  if (!service) notFound();

  const monthly = service.billing === "monthly";
  const from = formatPrice(lang, startingPrice(service));
  const related = relatedWork(lang, service.slug, service.work).slice(0, 3);
  const others = servicesFor(lang).filter((other) => other.slug !== service.slug);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary,
    url: `${site.url}${to(`/services/${service.slug}`)}`,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: "Worldwide",
    offers: service.packages.map((pack) => ({
      "@type": "Offer",
      name: `${pack.label}: ${pack.name}`,
      price: pack.price,
      priceCurrency: "IDR",
      description: pack.bestFor,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <FaqSchema items={service.faqs} />

      <PageHero
        crumbs={[{ href: "/#services", label: t.services }, { label: service.shortName }]}
        eyebrow={`${service.number} · ${service.name}`}
        title={
          <>
            {service.headline.lead} <em>{service.headline.em}</em>
          </>
        }
        lead={service.summary}
        ghost={service.number}
      >
        <div className="cta-row reveal" data-delay="3">
          <Link className="btn btn-primary" href={to(`/?service=${service.slug}#contact`)}>
            {monthly ? t.startCare : t.start}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <a className="btn" href="#packages">
            {t.seePackages}
            <Icon name="arrow-down" />
          </a>
        </div>
        <dl className="meta-row reveal" data-delay="4">
          <div>
            <dt>{monthly ? t.plansFrom : t.startsFrom}</dt>
            <dd>
              {from}
              {monthly ? t.mo : ""}
            </dd>
          </div>
          <div>
            <dt>{monthly ? t.commitment : t.delivery}</dt>
            <dd>{service.timeline}</dd>
          </div>
          <div>
            <dt>{t.pricing}</dt>
            <dd>{monthly ? t.flat : t.fixed}</dd>
          </div>
          <div>
            <dt>{t.ownership}</dt>
            <dd>{t.yours}</dd>
          </div>
        </dl>
      </PageHero>

      <section className="section" aria-labelledby="get-title">
        <div className="wrap">
          <SectionHead number="01" label={t.getLabel} id="get-title" title={service.tagline} />
          <div className="features reveal">
            {service.deliverables.map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {service.slug === "ai-chatbots" ? (
        <section className="section section-tight" aria-labelledby="demo-title" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="demo reveal">
              <div>
                <p className="label">{t.demoLabel}</p>
                <h2 id="demo-title">
                  {t.demoTitle} <em>{t.demoEm}</em>
                </h2>
                <p>{t.demoText}</p>
              </div>
              <ChatLauncher questions={t.demoAsks} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section-alt" aria-labelledby="fit-title">
        <div className="wrap split">
          <SectionHead number="02" label={t.fitLabel} id="fit-title" title={t.fitTitle}>
            {t.fitSub}
          </SectionHead>
          <ul className="fit reveal">
            {service.fit.map((line, index) => (
              <li key={line}>
                <span aria-hidden="true">{index + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="packages" aria-labelledby="packages-title">
        <div className="wrap">
          <SectionHead number="03" label={monthly ? t.plans : t.packages} id="packages-title" title={monthly ? t.plansTitle : t.packagesTitle}>
            {monthly ? t.plansSub : t.packagesSub}
          </SectionHead>
          <div className="reveal">
            <PackageCards service={service} />
          </div>
          <p className="pack-note reveal">
            {t.note} <Link href={to("/pricing")}>{t.compareAll}</Link>.
          </p>
        </div>
      </section>

      {!monthly ? (
        <section className="section section-alt" aria-labelledby="process-title">
          <div className="wrap">
            <SectionHead number="04" label={t.processLabel} id="process-title" title={t.processTitle}>
              {t.processSub}
            </SectionHead>
            <Steps />
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className={`section${monthly ? " section-alt" : ""}`} aria-labelledby="related-title">
          <div className="wrap">
            <SectionHead
              number={monthly ? "04" : "05"}
              label={t.practice}
              id="related-title"
              title={monthly ? t.keepRunning : t.builtBefore}
              aside={
                <Link className="text-link reveal" href={to("/work")}>
                  {t.allWork}
                  <Icon name="arrow" />
                </Link>
              }
            >
              {monthly ? t.keepSub : related.some((item) => item.concept) ? t.builtSubConcept : t.builtSub}
            </SectionHead>
            <div className="work-grid reveal">
              {related.map((item) => (
                <WorkCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`section${monthly ? "" : " section-alt"}`} aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number={monthly ? "05" : "06"} label={t.questions} id="faq-title" title={t.finePrint(service.shortName)} />
          <FaqList items={service.faqs} />
        </div>
      </section>

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead label={t.also} id="others-title" title={t.pairs} />
          <div className="svc-grid even">
            {others.slice(0, 4).map((other, index) => (
              <ServiceCard key={other.slug} service={other} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        href={`/?service=${service.slug}#contact`}
        title={
          <>
            {t.bandTitle} <em>{t.bandEm}</em>
          </>
        }
      >
        {monthly ? t.bandCare : t.bandProject}
      </CtaBand>
    </>
  );
}
