import Link from "next/link";
import { ConceptWork } from "@/components/ConceptWork";
import { CtaBand } from "@/components/CtaBand";
import { FaqList } from "@/components/Faq";
import { FeaturedProject } from "@/components/FeaturedProject";
import { HeroCore } from "@/components/HeroCore";
import { Testimonials } from "@/components/Testimonials";
import { Icon } from "@/components/Icon";
import { PricingMatrix } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { generalFaqsFor } from "@/content/faq";
import { principlesFor } from "@/content/process";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { conceptWorkFor, featuredWorkFor, workList } from "@/content/work";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

const tools = ["Next.js", "TypeScript", "Python", "WhatsApp Business Platform", "Google Sheets", "DuckDB", "Vercel"];

const text = {
  en: {
    avail: "Now booking new projects",
    h1: "Digital tools that",
    h1em: "earn their keep.",
    lead: `${site.name} is a two-person studio that builds websites, AI chatbots, dashboards and automations for small businesses. Fixed scope, fixed price, delivered in days, and you talk directly to the people who build it.`,
    start: "Start a project",
    seeWork: "See our work",
    facts: [
      ["25+", "products shipped by our founders, all live"],
      ["3–5 days", "from approved brief to a live landing page"],
      ["100%", "of the code and accounts belong to you"],
    ],
    toolsLabel: "Tools we build with",
    builtWith: "Built with",
    servicesLabel: "Services",
    servicesTitle: "Five things we do, and do properly.",
    servicesSub: "Each one comes as a fixed package with a clear price and delivery date. Pick one, or combine them into a single project.",
    workLabel: "Selected work",
    workTitle: "Proof, not promises.",
    workSub: "We are a new studio, so instead of client logos here is what our founders have shipped on their own. Every project is live. Go ahead and poke around.",
    workSubConcept: "Start with the demos made for businesses like yours: fictional clients, real working products. Below them is what our founders have shipped on their own. Everything is live. Go ahead and poke around.",
    foundersLabel: "From our founders",
    seeAll: (count: number) => `See all ${count} projects`,
    processLabel: "Process",
    processTitle: "From first message to launch in four steps.",
    processSub: "No discovery phases that last a quarter. You know the price and the date before we write a line of code.",
    pricingLabel: "Pricing",
    pricingTitle: "Prices on the page, not hidden behind a call.",
    compare: "Compare every package",
    pricingSub: "Every service comes in three sizes. Start small and move up when the business does.",
    whyLabel: "How we work",
    whyTitle: "Small on purpose.",
    whySub: "Two founders and no layers in between. That is how the price stays low and the answers stay fast.",
    meet: "Meet the studio",
    faqLabel: "Questions",
    faqTitle: "Asked before the first call.",
    faqSub: "Something else on your mind? The Quartermaster in the corner answers day and night.",
    bandTitle: "Tell us what you need.",
    bandEm: "We will tell you what it costs.",
    bandSub: "A one-minute brief gets you a fixed quote and a delivery date, usually within one working day.",
  },
  id: {
    avail: "Sedang menerima proyek baru",
    h1: "Teknologi digital yang",
    h1em: "benar-benar menghasilkan.",
    lead: `${site.name} adalah studio dua orang yang membuat website, chatbot AI, dashboard, dan otomasi untuk bisnis kecil. Scope jelas, harga tetap, selesai dalam hitungan hari, dan Anda bicara langsung dengan orang yang membangunnya.`,
    start: "Mulai proyek",
    seeWork: "Lihat karya kami",
    facts: [
      ["25+", "produk yang sudah dirilis para founder, semuanya live"],
      ["3–5 hari", "dari brief disetujui sampai landing page tayang"],
      ["100%", "kode dan akunnya milik Anda"],
    ],
    toolsLabel: "Tools yang kami pakai",
    builtWith: "Dibuat dengan",
    servicesLabel: "Layanan",
    servicesTitle: "Lima hal yang kami kerjakan, dan kerjakan dengan benar.",
    servicesSub: "Masing-masing berupa paket tetap dengan harga dan tanggal selesai yang jelas. Pilih satu, atau gabungkan jadi satu proyek.",
    workLabel: "Karya pilihan",
    workTitle: "Bukti, bukan janji.",
    workSub: "Kami studio baru, jadi alih-alih logo klien, inilah yang sudah dirilis para founder sendiri. Semua proyeknya live. Silakan dicoba.",
    workSubConcept: "Mulai dari demo yang dibuat untuk bisnis seperti milik Anda: kliennya fiktif, produknya benar-benar jalan. Di bawahnya ada produk yang dirilis para founder sendiri. Semuanya live. Silakan dicoba.",
    foundersLabel: "Dari para founder",
    seeAll: (count: number) => `Lihat semua ${count} proyek`,
    processLabel: "Proses",
    processTitle: "Dari pesan pertama sampai launch dalam empat langkah.",
    processSub: "Tidak ada fase discovery yang makan waktu tiga bulan. Anda tahu harga dan tanggalnya sebelum kami menulis satu baris kode.",
    pricingLabel: "Harga",
    pricingTitle: "Harga tertera di halaman, bukan disembunyikan di balik telepon.",
    compare: "Bandingkan semua paket",
    pricingSub: "Setiap layanan tersedia dalam tiga ukuran. Mulai dari yang kecil, naik saat bisnis Anda tumbuh.",
    whyLabel: "Cara kami bekerja",
    whyTitle: "Sengaja tetap kecil.",
    whySub: "Dua founder, tanpa lapisan di antaranya. Itu sebabnya harga tetap rendah dan jawaban tetap cepat.",
    meet: "Kenali studionya",
    faqLabel: "Pertanyaan",
    faqTitle: "Yang sering ditanya sebelum telepon pertama.",
    faqSub: "Ada pertanyaan lain? Quartermaster di pojok siap menjawab siang dan malam.",
    bandTitle: "Ceritakan kebutuhan Anda.",
    bandEm: "Kami beri tahu biayanya.",
    bandSub: "Brief satu menit, dan Anda dapat penawaran harga tetap beserta tanggal selesai, biasanya dalam satu hari kerja.",
  },
};

export default async function HomePage() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const services = servicesFor(lang);
  const work = workList(lang);
  const hasConcepts = conceptWorkFor(lang).length > 0;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="avail reveal">{t.avail}</p>
            <h1 className="reveal" data-delay="1">
              {t.h1} <em>{t.h1em}</em>
            </h1>
            <p className="lead reveal" data-delay="2">
              {t.lead}
            </p>
            <div className="cta-row reveal" data-delay="3">
              <Link className="btn btn-primary" href={to("/contact")}>
                {t.start}
                <Icon name="arrow" className="ic-move" />
              </Link>
              <Link className="btn" href={to("/work")}>
                {t.seeWork}
              </Link>
            </div>
            <dl className="facts reveal" data-delay="4">
              {t.facts.map(([figure, label]) => (
                <div key={figure}>
                  <dt>{figure}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroCore />
        </div>
      </section>

      <div className="strip">
        <ul className="wrap strip-in" aria-label={t.toolsLabel}>
          <li>
            <strong>{t.builtWith}</strong>
          </li>
          {tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </div>

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="wrap">
          <SectionHead number="01" label={t.servicesLabel} id="services-title" title={t.servicesTitle}>
            {t.servicesSub}
          </SectionHead>
          <div className="svc-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <SectionHead number="02" label={t.workLabel} id="work-title" title={t.workTitle}>
            {hasConcepts ? t.workSubConcept : t.workSub}
          </SectionHead>
          <ConceptWork headingId="concepts-title" />
          {hasConcepts ? (
            <p className="label founders-head reveal">
              <span>{t.foundersLabel}</span>
            </p>
          ) : null}
          {featuredWorkFor(lang).map((item, index) => (
            <FeaturedProject key={item.slug} item={item} index={index} />
          ))}
          <p className="section-foot reveal">
            <Link className="text-link" href={to("/work")}>
              {t.seeAll(work.length)}
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <section className="section" id="process" aria-labelledby="process-title">
        <div className="wrap">
          <SectionHead number="03" label={t.processLabel} id="process-title" title={t.processTitle}>
            {t.processSub}
          </SectionHead>
          <Steps />
        </div>
      </section>

      <section className="section section-alt" id="pricing" aria-labelledby="pricing-title">
        <div className="wrap">
          <SectionHead
            number="04"
            label={t.pricingLabel}
            id="pricing-title"
            title={t.pricingTitle}
            aside={
              <Link className="text-link reveal" href={to("/pricing")}>
                {t.compare}
                <Icon name="arrow" />
              </Link>
            }
          >
            {t.pricingSub}
          </SectionHead>
          <PricingMatrix />
        </div>
      </section>

      <section className="section" id="why" aria-labelledby="why-title">
        <div className="wrap">
          <SectionHead number="05" label={t.whyLabel} id="why-title" title={t.whyTitle}>
            {t.whySub}
          </SectionHead>
          <div className="features reveal">
            {principlesFor(lang).map((principle, index) => (
              <div key={principle.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </div>
            ))}
          </div>
          <Testimonials />
          <p className="section-foot reveal">
            <Link className="text-link" href={to("/about")}>
              {t.meet}
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <section className="section section-alt" id="faq" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="06" label={t.faqLabel} id="faq-title" title={t.faqTitle}>
            {t.faqSub}
          </SectionHead>
          <FaqList items={generalFaqsFor(lang).slice(0, 6)} />
        </div>
      </section>

      <CtaBand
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
