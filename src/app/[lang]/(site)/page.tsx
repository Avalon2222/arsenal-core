import Link from "next/link";
import { ConceptWork } from "@/components/ConceptWork";
import { ContactSection } from "@/components/ContactSection";
import { Flagship } from "@/components/Flagship";
import { FaqList } from "@/components/Faq";
import { HeroCore } from "@/components/HeroCore";
import { Testimonials } from "@/components/Testimonials";
import { Icon } from "@/components/Icon";
import { PricingTiers } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { Team } from "@/components/Team";
import { generalFaqsFor } from "@/content/faq";
import { principlesFor } from "@/content/process";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { founders } from "@/content/team";
import { conceptWorkFor, mainWorkFor } from "@/content/work";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

const conceptCount = conceptWorkFor("en").length;

/**
 * Concept projects on the home page, below the main one; /work shows them all. The first seven get a full row
 * each (screenshot on alternating sides), then one or two per service in pairs.
 */
const homePicks = ["adfa-kos", "dwara-properti", "sekar-janji", "arka-motor-gallery", "kafilah-zamrud", "adfa-saos", "dulang-laras", "sela-coffee", "tepi-kala", "laris-board", "ops-autopilot", "sigap-wa", "tilik-transfer"];

const tools = ["Next.js", "TypeScript", "Python", "WhatsApp Business Platform", "Google Sheets", "DuckDB", "Vercel"];

const text = {
  en: {
    avail: "Now booking new projects",
    h1: "Digital tools that",
    h1em: "earn their keep.",
    lead: `${site.name} is a two-person studio that builds websites, AI chatbots, dashboards and automations for small businesses. Clear scope, a price agreed upfront, delivered in days, and you talk directly to the people who build it.`,
    start: "Start a project",
    seeWork: "See our work",
    facts: [
      [`${conceptCount}`, "live demos built for businesses like yours"],
      ["3–5 days", "from approved brief to a live landing page"],
      ["100%", "of the code and accounts belong to you"],
    ],
    toolsLabel: "Tools we build with",
    builtWith: "Built with",
    servicesLabel: "Services",
    servicesTitle: "Five things we do, and do properly.",
    servicesSub: "Each one comes in ready-made packages. We tailor the price to your needs and agree on it, with the delivery date, before work starts.",
    workLabel: "Selected work",
    workTitle: "Proof, not promises.",
    workSub: "We are a new studio, so instead of client logos you get the real thing: working demos you can open and try right now.",
    seeAll: (count: number) => `See all ${count} projects`,
    processLabel: "Process",
    processTitle: "From first message to launch in four steps.",
    processSub: "No discovery phases that last a quarter. You know the price and the date before we write a line of code.",
    pricingLabel: "Packages",
    pricingTitle: "Pick a size. We'll price it around you.",
    compare: "Compare every package",
    pricingSub: "Every service comes in three sizes. Choose the one that sounds right and contact us: after a short, free chat you get a price that fits your business, agreed in writing before we start.",
    whyLabel: "How we work",
    whyTitle: "Small on purpose.",
    whySub: "Two founders and no layers in between. That is how the price stays low and the answers stay fast.",
    aboutLabel: "About",
    aboutTitle: "Good tools should not be reserved for big companies.",
    aboutP1: "A corner shop with a clear website, an assistant that answers at midnight and a dashboard that shows yesterday's sales competes differently.",
    aboutP1strong: "None of that needs a large budget any more. It needs someone who knows how to build it properly.",
    aboutP2: `That is the whole idea behind ${site.name}, short for ${site.expansion}: well-made digital tools, sized and priced for businesses with five employees rather than five hundred. We keep the studio small on purpose, so the people you brief are the people who build.`,
    aboutP3: "We are based in Indonesia and work in English and Bahasa Indonesia. Every demo on this site was designed, built and is still run by the two of us, so what you see is exactly what you would get.",
    aboutProfile: "Read the studio profile",
    teamTitle: founders.length > 1 ? "Two founders. No middlemen." : "Founder-led. No middlemen.",
    teamSub: "No sales team, no account managers and no juniors learning on your project. You work with the founders from the first message to launch day.",
    faqLabel: "Questions",
    faqTitle: "Asked before the first call.",
    faqSub: "Something else on your mind? The Quartermaster in the corner answers day and night.",
  },
  id: {
    avail: "Sedang menerima proyek baru",
    h1: "Teknologi digital yang",
    h1em: "benar-benar menghasilkan.",
    lead: `${site.name} adalah studio dua orang yang membuat website, chatbot AI, dashboard, dan otomasi untuk bisnis kecil. Scope jelas, harga disepakati di awal, selesai dalam hitungan hari, dan Anda bicara langsung dengan orang yang membangunnya.`,
    start: "Mulai proyek",
    seeWork: "Lihat karya kami",
    facts: [
      [`${conceptCount}`, "demo live untuk bisnis seperti milik Anda"],
      ["3–5 hari", "dari brief disetujui sampai landing page tayang"],
      ["100%", "kode dan akunnya milik Anda"],
    ],
    toolsLabel: "Tools yang kami pakai",
    builtWith: "Dibuat dengan",
    servicesLabel: "Layanan",
    servicesTitle: "Lima hal yang kami kerjakan, dan kerjakan dengan benar.",
    servicesSub: "Masing-masing tersedia dalam paket siap pilih. Harganya menyesuaikan kebutuhan Anda, dan disepakati bersama tanggal selesainya sebelum pekerjaan dimulai.",
    workLabel: "Karya pilihan",
    workTitle: "Bukti, bukan janji.",
    workSub: "Kami studio baru, jadi alih-alih logo klien, Anda bisa langsung mencoba hasil nyatanya: demo yang benar-benar jalan dan bisa dibuka sekarang juga.",
    seeAll: (count: number) => `Lihat semua ${count} proyek`,
    processLabel: "Proses",
    processTitle: "Dari pesan pertama sampai launch dalam empat langkah.",
    processSub: "Tidak ada fase discovery yang makan waktu tiga bulan. Anda tahu harga dan tanggalnya sebelum kami menulis satu baris kode.",
    pricingLabel: "Paket",
    pricingTitle: "Pilih ukurannya. Harganya kami sesuaikan dengan Anda.",
    compare: "Bandingkan semua paket",
    pricingSub: "Setiap layanan tersedia dalam tiga ukuran. Pilih yang paling pas lalu hubungi kami: setelah ngobrol singkat (gratis), Anda menerima harga yang sesuai dengan bisnis Anda, tertulis sebelum kami mulai.",
    whyLabel: "Cara kami bekerja",
    whyTitle: "Sengaja tetap kecil.",
    whySub: "Dua founder, tanpa lapisan di antaranya. Itu sebabnya harga tetap rendah dan jawaban tetap cepat.",
    aboutLabel: "Tentang",
    aboutTitle: "Tools yang bagus tidak seharusnya hanya untuk perusahaan besar.",
    aboutP1: "Toko di ujung jalan yang punya website jelas, asisten yang menjawab tengah malam, dan dashboard berisi penjualan kemarin akan bersaing dengan cara yang berbeda.",
    aboutP1strong: "Semua itu tidak lagi butuh anggaran besar. Yang dibutuhkan adalah orang yang tahu cara membangunnya dengan benar.",
    aboutP2: `Itulah ide di balik ${site.name}, singkatan dari ${site.expansion}: tools digital yang dibuat dengan baik, dengan ukuran dan harga untuk bisnis dengan lima karyawan, bukan lima ratus. Studio ini sengaja kami jaga tetap kecil, supaya orang yang Anda briefing adalah orang yang membangunnya.`,
    aboutP3: "Kami berbasis di Indonesia dan bekerja dalam Bahasa Indonesia dan Inggris. Setiap demo di situs ini didesain, dibangun, dan masih dijalankan oleh kami berdua, jadi yang Anda lihat adalah persis yang akan Anda dapat.",
    aboutProfile: "Baca profil studio",
    teamTitle: founders.length > 1 ? "Dua founder. Tanpa perantara." : "Dipimpin founder. Tanpa perantara.",
    teamSub: "Tidak ada tim sales, account manager, atau junior yang belajar di proyek Anda. Anda bekerja dengan para founder dari pesan pertama sampai hari launch.",
    faqLabel: "Pertanyaan",
    faqTitle: "Yang sering ditanya sebelum telepon pertama.",
    faqSub: "Ada pertanyaan lain? Quartermaster di pojok siap menjawab siang dan malam.",
  },
};

export default async function HomePage() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const services = servicesFor(lang);
  const main = mainWorkFor(lang);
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
              <Link className="btn btn-primary" href={to("/#contact")}>
                {t.start}
                <Icon name="arrow" className="ic-move" />
              </Link>
              <Link className="btn" href={to("/#work")}>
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
            {t.workSub}
          </SectionHead>
        </div>
        {main ? <Flagship item={main} skipTo="more-work" /> : null}
        <div className="wrap more-work" id="more-work">
          <ConceptWork headingId="concepts-title" picks={homePicks} leads={7} />
          <p className="section-foot reveal">
            <Link className="text-link" href={to("/work")}>
              {t.seeAll(conceptCount)}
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
          <PricingTiers />
        </div>
      </section>

      <section className="section" id="about" aria-labelledby="about-title">
        <div className="wrap">
          <div className="split">
            <SectionHead number="05" label={t.aboutLabel} id="about-title" title={t.aboutTitle} />
            <div className="prose reveal">
              <p>
                {t.aboutP1} <strong>{t.aboutP1strong}</strong>
              </p>
              <p>{t.aboutP2}</p>
              <p>{t.aboutP3}</p>
              <p>
                <Link className="text-link" href={to("/profile")}>
                  {t.aboutProfile}
                  <Icon name="arrow" />
                </Link>
              </p>
            </div>
          </div>
          <header className="sub-head reveal">
            <h3 id="team-title">{t.teamTitle}</h3>
            <p>{t.teamSub}</p>
          </header>
          <Team />
        </div>
      </section>

      <section className="section section-alt" id="why" aria-labelledby="why-title">
        <div className="wrap">
          <SectionHead number="06" label={t.whyLabel} id="why-title" title={t.whyTitle}>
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
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="07" label={t.faqLabel} id="faq-title" title={t.faqTitle}>
            {t.faqSub}
          </SectionHead>
          <FaqList items={generalFaqsFor(lang).slice(0, 6)} />
        </div>
      </section>

      <ContactSection number="08" />
    </>
  );
}
