import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { ConceptWork } from "@/components/ConceptWork";
import { ContactSection } from "@/components/ContactSection";
import { Flagship } from "@/components/Flagship";
import { Founded } from "@/components/Founded";
import { FaqList } from "@/components/Faq";
import { Gate } from "@/components/Gate";
import { VisionMission } from "@/components/VisionMission";
import { Testimonials } from "@/components/Testimonials";
import { Icon } from "@/components/Icon";
import { Bundles } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { Team } from "@/components/Team";
import { generalFaqsFor } from "@/content/faq";
import { ARTICLES_ROOT } from "@/content/articles";
import { BEKASI_ROOT } from "@/content/bekasi";
import { LOCAL_ROOT } from "@/content/local";
import { nichePath } from "@/content/niche";
import { principlesFor } from "@/content/process";
import { servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { founders } from "@/content/team";
import { conceptWorkFor, mainWorkFor, WORK_PICKS } from "@/content/work";
import { GATE_FOCUS, GATE_LEAD, GATE_STONES } from "@/content/gate";
import { gateDemos, gateGroups } from "@/lib/gateDemos";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { languageAlternates } from "@/lib/meta";

const conceptCount = conceptWorkFor("en").length;

/**
 * Concept projects on the home page, below the main one. Every demo can already be tried in the room behind
 * the arch and /work has them all, so this is the short selection of content/work.ts.
 */
const homePicks = WORK_PICKS;

const tools = ["Next.js", "TypeScript", "Python", "WhatsApp Business Platform", "Google Sheets", "DuckDB", "Vercel"];

const text = {
  en: {
    facts: [
      [`${conceptCount}`, "live demos built for businesses like yours"],
      ["3–5 days", "from approved brief to a live landing page"],
      ["100%", "of the code and accounts are yours at handover"],
    ],
    toolsLabel: "Tools we build with",
    builtWith: "Built with",
    byBusiness: "Websites by kind of business",
    cost: "What a website costs",
    bekasi: "Web developer in Bekasi",
    cirebon: "Web developer in Cirebon",
    articles: "Articles for business owners",
    servicesLabel: "Services",
    servicesTitle: "Six things we do, and do properly.",
    servicesSub: "Take one on its own, or a package that combines several. The prices are in the pricing section below, and yours is fixed in writing, with the delivery date, before work starts.",
    workLabel: "Selected work",
    workTitle: "Proof, not promises.",
    workSub: "We are a new studio, so instead of client logos you get the real thing: working demos you can open and try right now.",
    seeAll: (count: number) => `See all ${count} projects`,
    processLabel: "Process",
    processTitle: "From first message to launch in four steps.",
    processSub: "No discovery phases that last a quarter. You know the price and the date before we write a line of code.",
    pricingLabel: "Packages",
    pricingTitle: "Three packages. Every price in the open.",
    compare: "All prices and single services",
    pricingSub: "Website and dashboard to start, an AI chatbot on top, or the full setup with automation. Each package has one published price, and the launch price is held for our first ten clients. Want a different mix? Build your own package and see the total as you go.",
    build: "Build your own package",
    whyLabel: "How we work",
    whyTitle: "Small on purpose.",
    whySub: "Two founders and no layers in between. That is how the price stays low and the answers stay fast.",
    aboutLabel: "About",
    aboutTitle: "Good tools should not depend on the size of the company.",
    aboutP1: "A corner shop with a clear website, an assistant that answers at midnight and a dashboard that shows yesterday's sales competes differently. So does a company of fifty whose reports finally write themselves.",
    aboutP1strong: "None of that needs a large budget any more. It needs someone who knows how to build it properly.",
    aboutP2: `That is the whole idea behind ${site.name}, short for ${site.expansion}: well-made digital tools for every type of business and company, sized and priced to fit a shop run by five people as well as a company of several hundred. We keep the studio small on purpose, so the people you brief are the people who build.`,
    aboutP3: "We are based in Bekasi, West Java, and work in English and Bahasa Indonesia. Every demo on this site was designed, built and is still run by the two of us, so what you see is exactly what you would get.",
    aboutProfile: "Read the studio profile",
    teamTitle: founders.length > 1 ? "Two founders. No middlemen." : "Founder-led. No middlemen.",
    teamSub: "No sales team, no account managers and no juniors learning on your project. You work with the founders from the first message to launch day.",
    faqLabel: "Questions",
    faqTitle: "Asked before the first call.",
    faqSub: "Something else on your mind? The Quartermaster in the corner answers day and night.",
  },
  id: {
    facts: [
      [`${conceptCount}`, "demo live untuk bisnis seperti milik Anda"],
      ["3–5 hari", "dari brief disetujui sampai landing page tayang"],
      ["100%", "kode dan akunnya milik Anda saat serah terima"],
    ],
    toolsLabel: "Tools yang kami pakai",
    builtWith: "Dibuat dengan",
    byBusiness: "Website per jenis usaha",
    cost: "Biaya pembuatan website",
    bekasi: "Website developer di Bekasi",
    cirebon: "Web developer di Cirebon",
    articles: "Artikel untuk pemilik usaha",
    servicesLabel: "Layanan",
    servicesTitle: "Enam hal yang kami kerjakan, dan kerjakan dengan benar.",
    servicesSub: "Ambil satu layanan saja, atau paket yang menggabungkan beberapa. Harganya ada di bagian harga di bawah, dan dikunci tertulis bersama tanggal selesai sebelum pekerjaan dimulai.",
    workLabel: "Karya pilihan",
    workTitle: "Bukti, bukan janji.",
    workSub: "Kami studio baru, jadi alih-alih logo klien, Anda bisa langsung mencoba hasil nyatanya: demo yang benar-benar jalan dan bisa dibuka sekarang juga.",
    seeAll: (count: number) => `Lihat semua ${count} proyek`,
    processLabel: "Proses",
    processTitle: "Dari pesan pertama sampai launch dalam empat langkah.",
    processSub: "Tidak ada fase discovery yang makan waktu tiga bulan. Anda tahu harga dan tanggalnya sebelum kami menulis satu baris kode.",
    pricingLabel: "Paket",
    pricingTitle: "Tiga paket. Semua harga terbuka.",
    compare: "Semua harga dan layanan satuan",
    pricingSub: "Website dan dashboard untuk memulai, chatbot AI di atasnya, atau paket lengkap dengan otomasi. Setiap paket punya satu harga yang tertera, dan harga launching berlaku untuk sepuluh klien pertama. Mau kombinasi lain? Susun paket sendiri dan lihat totalnya sambil memilih.",
    build: "Susun paket sendiri",
    whyLabel: "Cara kami bekerja",
    whyTitle: "Sengaja tetap kecil.",
    whySub: "Dua founder, tanpa lapisan di antaranya. Itu sebabnya harga tetap rendah dan jawaban tetap cepat.",
    aboutLabel: "Tentang",
    aboutTitle: "Tools yang bagus tidak seharusnya bergantung pada besar kecilnya perusahaan.",
    aboutP1: "Toko di ujung jalan yang punya website jelas, asisten yang menjawab tengah malam, dan dashboard berisi penjualan kemarin akan bersaing dengan cara yang berbeda. Begitu juga perusahaan berisi lima puluh orang yang laporannya akhirnya tersusun sendiri.",
    aboutP1strong: "Semua itu tidak lagi butuh anggaran besar. Yang dibutuhkan adalah orang yang tahu cara membangunnya dengan benar.",
    aboutP2: `Itulah ide di balik ${site.name}, singkatan dari ${site.expansion}: tools digital yang dibuat dengan baik untuk semua jenis bisnis dan perusahaan, dengan ukuran dan harga yang pas untuk toko berisi lima orang maupun perusahaan berisi ratusan orang. Studio ini sengaja kami jaga tetap kecil, supaya orang yang Anda briefing adalah orang yang membangunnya.`,
    aboutP3: "Kami berbasis di Bekasi, Jawa Barat, dan bekerja dalam Bahasa Indonesia dan Inggris. Setiap demo di situs ini didesain, dibangun, dan masih dijalankan oleh kami berdua, jadi yang Anda lihat adalah persis yang akan Anda dapat.",
    aboutProfile: "Baca profil studio",
    teamTitle: founders.length > 1 ? "Dua founder. Tanpa perantara." : "Dipimpin founder. Tanpa perantara.",
    teamSub: "Tidak ada tim sales, account manager, atau junior yang belajar di proyek Anda. Anda bekerja dengan para founder dari pesan pertama sampai hari launch.",
    faqLabel: "Pertanyaan",
    faqTitle: "Yang sering ditanya sebelum telepon pertama.",
    faqSub: "Ada pertanyaan lain? Quartermaster di pojok siap menjawab siang dan malam.",
  },
};

/** The title, description and share card come from the layout; the home page adds its own address. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { alternates: { canonical: localize(lang, "/"), languages: languageAlternates("/") } };
}

export default async function HomePage() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const services = servicesFor(lang);
  const main = mainWorkFor(lang);
  const demos = gateDemos(lang);
  return (
    <>
      <Gate demos={demos} stones={GATE_STONES} lead={GATE_LEAD} focus={GATE_FOCUS} groups={gateGroups(lang, demos)} />

      <div className="strip">
        <div className="strip-facts">
          <dl className="wrap facts reveal">
            {t.facts.map(([figure, label]) => (
              <div key={figure}>
                <dt>{figure}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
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
          <SectionHead number="02" label={t.servicesLabel} id="services-title" title={t.servicesTitle}>
            {t.servicesSub}
          </SectionHead>
          <div className="svc-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} delay={index % 3} />
            ))}
          </div>
          <ul className="more-links reveal">
            {[
              { href: nichePath(""), label: t.byBusiness },
              { href: nichePath("biaya"), label: t.cost },
              { href: BEKASI_ROOT, label: t.bekasi },
              { href: LOCAL_ROOT, label: t.cirebon },
              { href: ARTICLES_ROOT, label: t.articles },
            ].map((link) => (
              <li key={link.href}>
                <Link className="text-link" href={to(link.href)}>
                  {link.label}
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-alt" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <SectionHead number="03" label={t.workLabel} id="work-title" title={t.workTitle}>
            {t.workSub}
          </SectionHead>
        </div>
        {main ? <Flagship item={main} skipTo="more-work" /> : null}
        <div className="wrap more-work" id="more-work">
          <ConceptWork headingId="concepts-title" picks={homePicks} rail />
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
          <SectionHead number="04" label={t.processLabel} id="process-title" title={t.processTitle}>
            {t.processSub}
          </SectionHead>
          <Steps />
        </div>
      </section>

      <section className="section section-alt" id="pricing" aria-labelledby="pricing-title">
        <div className="wrap">
          <SectionHead
            number="05"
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
          <Bundles />
          <p className="section-foot reveal">
            <Link className="btn" href={to("/build")}>
              <Icon name="sliders" />
              {t.build}
            </Link>
          </p>
        </div>
      </section>

      <section className="section" id="about" aria-labelledby="about-title">
        <div className="wrap">
          <div className="split">
            <SectionHead number="06" label={t.aboutLabel} id="about-title" title={t.aboutTitle} after={<Founded />} />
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
          <VisionMission />
          <header className="sub-head reveal">
            <h3 id="team-title">{t.teamTitle}</h3>
            <p>{t.teamSub}</p>
          </header>
          <Team />
        </div>
      </section>

      <section className="section section-alt" id="why" aria-labelledby="why-title">
        <div className="wrap">
          <SectionHead number="07" label={t.whyLabel} id="why-title" title={t.whyTitle}>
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
          <SectionHead number="08" label={t.faqLabel} id="faq-title" title={t.faqTitle}>
            {t.faqSub}
          </SectionHead>
          <FaqList items={generalFaqsFor(lang).slice(0, 7)} />
        </div>
      </section>

      <ContactSection number="09" />
    </>
  );
}
