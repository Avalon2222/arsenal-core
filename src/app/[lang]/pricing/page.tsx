import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PackageCards, PricingMatrix } from "@/components/Pricing";
import { PricingTabs } from "@/components/PricingTabs";
import { SectionHead } from "@/components/SectionHead";
import { generalFaqsFor } from "@/content/faq";
import { alwaysIncludedFor, carePlansFor, projectServicesFor } from "@/content/services";
import { site } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Pricing",
    description: "Fixed package prices for websites, AI chatbots, dashboards and automation, plus monthly care plans. Every price is on the page.",
    h1: "Every price,",
    h1em: "on the page.",
    lead: "No hourly rates and no quote that depends on how you sound on the phone. Each service comes in three fixed sizes, confirmed in writing before work begins.",
    seePackages: "See the packages",
    quote: "Get a fixed quote",
    glanceLabel: "At a glance",
    glanceTitle: "Four services, three sizes each.",
    glanceSub: "Starter solves one clear problem. Growth suits most established businesses. Pro connects to the rest of your operation.",
    packagesLabel: "Packages",
    packagesTitle: "What each package includes.",
    packagesSub: "Choose a service to see its three packages side by side.",
    packagesNote: `Prices start from the figure shown, in Indonesian rupiah. Payment is ${site.terms.deposit}. Third-party costs such as a domain, paid hosting, WhatsApp Business Platform charges or AI usage are billed at cost.`,
    careLabel: "Monthly care",
    careTitle: "Then keep it running.",
    careLink: "How care plans work",
    careSub: `Optional, month to month, and cancellable with ${site.terms.carePlanNotice}' notice. Hosting, updates, backups and small changes become our job.`,
    includedLabel: "Always included",
    includedTitle: "In every package, at every price.",
    faqLabel: "Questions",
    faqTitle: "Money questions, answered plainly.",
    bandTitle: "Something that does not fit a box?",
    bandEm: "We quote that too.",
    bandSub: "Combine services, trim a package or describe something else entirely. The quote is still fixed, and still in writing.",
  },
  id: {
    title: "Harga",
    description: "Harga paket tetap untuk website, chatbot AI, dashboard, dan otomasi, plus paket perawatan bulanan. Semua harga tertera di halaman.",
    h1: "Semua harga,",
    h1em: "tertera di sini.",
    lead: "Tanpa tarif per jam dan tanpa penawaran yang tergantung kesan Anda di telepon. Setiap layanan punya tiga ukuran tetap, dikonfirmasi tertulis sebelum pekerjaan dimulai.",
    seePackages: "Lihat paketnya",
    quote: "Minta harga tetap",
    glanceLabel: "Sekilas",
    glanceTitle: "Empat layanan, masing-masing tiga ukuran.",
    glanceSub: "Starter menyelesaikan satu masalah yang jelas. Growth cocok untuk kebanyakan bisnis yang sudah berjalan. Pro tersambung ke seluruh operasional Anda.",
    packagesLabel: "Paket",
    packagesTitle: "Isi setiap paket.",
    packagesSub: "Pilih layanan untuk melihat tiga paketnya berdampingan.",
    packagesNote:
      "Harga dimulai dari angka yang tertera, dalam rupiah. Pembayaran 50% di awal dan 50% saat launch. Biaya pihak ketiga seperti domain, hosting berbayar, biaya WhatsApp Business Platform, atau pemakaian AI ditagih sesuai biaya asli.",
    careLabel: "Perawatan bulanan",
    careTitle: "Lalu biarkan tetap berjalan.",
    careLink: "Cara kerja paket perawatan",
    careSub: "Opsional, bulanan, dan bisa dihentikan dengan pemberitahuan 30 hari. Hosting, update, backup, dan perubahan kecil jadi urusan kami.",
    includedLabel: "Selalu termasuk",
    includedTitle: "Di setiap paket, di setiap harga.",
    faqLabel: "Pertanyaan",
    faqTitle: "Soal uang, dijawab apa adanya.",
    bandTitle: "Kebutuhan Anda tidak masuk paket mana pun?",
    bandEm: "Kami tetap kasih harga.",
    bandSub: "Gabungkan layanan, kurangi isi paket, atau ceritakan kebutuhan yang sama sekali berbeda. Harganya tetap fix, dan tetap tertulis.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/pricing", lang });
}

export default async function PricingPage() {
  const lang = await getLang();
  const t = text[lang];
  const faqs = generalFaqsFor(lang).slice(0, 5);
  const carePlans = carePlansFor(lang);
  return (
    <>
      <FaqSchema items={faqs} />
      <PageHero
        crumbs={[{ label: t.title }]}
        eyebrow={t.title}
        title={
          <>
            {t.h1} <em>{t.h1em}</em>
          </>
        }
        lead={t.lead}
      >
        <div className="cta-row reveal" data-delay="3">
          <a className="btn btn-primary" href="#packages">
            {t.seePackages}
            <Icon name="arrow-down" />
          </a>
          <Link className="btn" href={localize(lang, "/#contact")}>
            {t.quote}
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-labelledby="overview-title">
        <div className="wrap">
          <SectionHead number="01" label={t.glanceLabel} id="overview-title" title={t.glanceTitle}>
            {t.glanceSub}
          </SectionHead>
          <PricingMatrix />
        </div>
      </section>

      <section className="section section-alt" id="packages" aria-labelledby="packages-title">
        <div className="wrap">
          <SectionHead number="02" label={t.packagesLabel} id="packages-title" title={t.packagesTitle}>
            {t.packagesSub}
          </SectionHead>
          <div className="reveal">
            <PricingTabs tabs={projectServicesFor(lang).map((service) => ({ slug: service.slug, label: service.shortName, panel: <PackageCards service={service} /> }))} />
          </div>
          <p className="pack-note reveal">{t.packagesNote}</p>
        </div>
      </section>

      <section className="section" id="care" aria-labelledby="care-title">
        <div className="wrap">
          <SectionHead
            number="03"
            label={t.careLabel}
            id="care-title"
            title={t.careTitle}
            aside={
              <Link className="text-link reveal" href={localize(lang, `/services/${carePlans.slug}`)}>
                {t.careLink}
                <Icon name="arrow" />
              </Link>
            }
          >
            {t.careSub}
          </SectionHead>
          <div className="reveal">
            <PackageCards service={carePlans} />
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="included-title">
        <div className="wrap">
          <SectionHead number="04" label={t.includedLabel} id="included-title" title={t.includedTitle} />
          <div className="features reveal">
            {alwaysIncludedFor(lang).map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="05" label={t.faqLabel} id="faq-title" title={t.faqTitle} />
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand
        cta={t.quote}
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
