import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { CtaBand } from "@/components/CtaBand";
import { PriceText } from "@/components/Currency";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { Bundles, PackageCards, SingleServices } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { SocialPlanner } from "@/components/social/SocialPlanner";
import { generalFaqsFor } from "@/content/faq";
import { LAUNCH_CLIENTS, pricingFor } from "@/content/pricing";
import { alwaysIncludedFor, carePlansFor, socialServiceFor, videoServiceFor } from "@/content/services";
import { site } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const text = {
  en: {
    title: "Packages & prices",
    description: `Three packages, four single services, AI Content, social media handling and care after launch, every price published. Launch prices for the first ${LAUNCH_CLIENTS} clients.`,
    h1: "Every price, in the open.",
    h1em: "Pick a package or build your own.",
    lead: `No hourly rates and no "contact us for a quote". Three packages and four single services, each with a published price, plus AI Content, daily social media content and care after launch. Mix them in the package builder and the total updates as you go.`,
    seePackages: "See the packages",
    build: "Build my own package",
    bundlesLabel: "Packages",
    bundlesTitle: "Three packages. One price each.",
    bundlesSub: `Each package holds the base scope of the services it names, two guaranteed revision rounds and sixty days of free fixes. The crossed-out figure is the regular price; the launch price is for our first ${LAUNCH_CLIENTS} clients.`,
    singleLabel: "Single services",
    singleTitle: "Or just the one thing you need.",
    singleSub: "Every service can be bought on its own at a start-from price for its base scope. Anything beyond that is priced in your blueprint before work begins.",
    videoLabel: "AI Content",
    videoTitle: "AI videos and posts for your feed.",
    videoLink: "How AI Content works",
    videoSub: "Made with AI from your own photos and products, directed and edited by us. The prices below are for videos, AI cost included: one when you need it, or three a month, alone or with any package. Feed posts, a single image or a carousel, are quoted by the number of posts, in writing, before we start.",
    socialLabel: "Social media handling",
    socialTitle: "Daily content, for as long as you choose.",
    socialLink: "How social media handling works",
    socialSub: "Reels and posts for Instagram and TikTok every day, from one week to ninety days, published by us or by you. Slide the length and the price follows; the profile makeover is included from 30 days.",
    careLabel: "After launch",
    careTitle: "Care, only if you want it.",
    careLink: "How care works",
    careSub: "No subscription is required and the website stays yours. The first month is free for everyone; after that you pay per change, per month, or once a year.",
    includedLabel: "Always included",
    includedTitle: "In every package, whatever the size.",
    faqLabel: "Questions",
    faqTitle: "Questions, answered plainly.",
    bandTitle: "Want it exactly your way?",
    bandEm: "Build the package yourself.",
    bandSub: "Pick a package or single services, add AI Content and care, and see the total before you write a word. The brief you send arrives with your choices attached. Extra revision rounds are {extraRound} each.",
    bandCta: "Open the package builder",
    payment: `Payment is ${site.terms.deposit}.`,
  },
  id: {
    title: "Paket & harga",
    description: `Tiga paket, empat layanan satuan, AI Content, social media handling, dan perawatan setelah launch, semua harganya terbuka. Harga launching untuk ${LAUNCH_CLIENTS} klien pertama.`,
    h1: "Semua harga, terbuka.",
    h1em: "Pilih paket atau susun sendiri.",
    lead: `Tanpa tarif per jam dan tanpa "hubungi kami untuk penawaran". Tiga paket dan empat layanan satuan dengan harga yang tertera, plus AI Content, konten sosmed harian, dan perawatan setelah launch. Padukan di penyusun paket, totalnya langsung terlihat.`,
    seePackages: "Lihat paketnya",
    build: "Susun paket sendiri",
    bundlesLabel: "Paket",
    bundlesTitle: "Tiga paket. Satu harga tiap paket.",
    bundlesSub: `Setiap paket berisi scope dasar dari layanan yang disebutnya, dua putaran revisi yang dijamin, dan enam puluh hari perbaikan gratis. Angka yang dicoret adalah harga normal; harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama.`,
    singleLabel: "Layanan satuan",
    singleTitle: "Atau cukup satu yang Anda butuhkan.",
    singleSub: "Setiap layanan bisa dibeli sendiri dengan harga mulai dari untuk scope dasarnya. Yang di luar itu dihitung di blueprint sebelum pekerjaan dimulai.",
    videoLabel: "AI Content",
    videoTitle: "Video dan postingan AI untuk feed Anda.",
    videoLink: "Cara kerja AI Content",
    videoSub: "Dibuat dengan AI dari foto dan produk Anda, kami yang mengarahkan dan mengedit. Harga di bawah ini untuk video, sudah termasuk biaya AI: satu saat butuh, atau tiga per bulan, sendiri maupun bersama paket mana pun. Postingan feed, satu gambar atau carousel, dihitung dari jumlah postingannya, tertulis, sebelum kami mulai.",
    socialLabel: "Social media handling",
    socialTitle: "Konten harian, selama yang Anda mau.",
    socialLink: "Cara kerja social media handling",
    socialSub: "Reels dan postingan untuk Instagram dan TikTok setiap hari, dari satu minggu sampai sembilan puluh hari, diunggah oleh kami atau oleh Anda. Geser durasinya dan harganya ikut; foto profil dan bio baru termasuk mulai 30 hari.",
    careLabel: "Setelah launch",
    careTitle: "Perawatan, hanya kalau Anda mau.",
    careLink: "Cara kerja perawatan",
    careSub: "Tanpa langganan wajib, dan website tetap milik Anda. Bulan pertama gratis untuk semua; setelah itu bayar per perubahan, per bulan, atau sekali setahun.",
    includedLabel: "Selalu termasuk",
    includedTitle: "Di setiap paket, apa pun ukurannya.",
    faqLabel: "Pertanyaan",
    faqTitle: "Pertanyaan, dijawab apa adanya.",
    bandTitle: "Mau persis sesuai kebutuhan?",
    bandEm: "Susun paketnya sendiri.",
    bandSub: "Pilih paket atau layanan satuan, tambahkan AI Content dan perawatan, lalu lihat totalnya sebelum menulis sepatah kata pun. Brief yang Anda kirim datang bersama pilihan Anda. Putaran revisi tambahan {extraRound} per putaran.",
    bandCta: "Buka penyusun paket",
    payment: "Pembayaran 50% di awal dan 50% saat launch.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].title, description: text[lang].description, path: "/pricing", lang });
}

export default async function PricingPage() {
  const lang = await getLang();
  const t = text[lang];
  const p = pricingFor(lang);
  const faqs = generalFaqsFor(lang).slice(0, 7);
  const carePlans = carePlansFor(lang);
  const video = videoServiceFor(lang);
  const social = socialServiceFor(lang);
  return (
    <>
      <FaqSchema items={faqs} lang={lang} />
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
          <Link className="btn" href={localize(lang, "/build")}>
            <Icon name="sliders" />
            {t.build}
          </Link>
        </div>
      </PageHero>

      <section className="section" id="packages" aria-labelledby="bundles-title">
        <div className="wrap">
          <SectionHead number="01" label={t.bundlesLabel} id="bundles-title" title={t.bundlesTitle}>
            {t.bundlesSub}
          </SectionHead>
          <Bundles />
        </div>
      </section>

      <section className="section section-alt" id="single" aria-labelledby="single-title">
        <div className="wrap">
          <SectionHead number="02" label={t.singleLabel} id="single-title" title={t.singleTitle}>
            {t.singleSub}
          </SectionHead>
          <SingleServices />
          <p className="pack-note reveal">
            {p.revisions}. <PriceText>{p.extraRevision}</PriceText>. {p.fixes}.
          </p>
        </div>
      </section>

      <section className="section" id="video" aria-labelledby="video-title">
        <div className="wrap">
          <SectionHead
            number="03"
            label={t.videoLabel}
            id="video-title"
            title={t.videoTitle}
            aside={
              <Link className="text-link reveal" href={localize(lang, `/services/${video.slug}`)}>
                {t.videoLink}
                <Icon name="arrow" />
              </Link>
            }
          >
            {t.videoSub}
          </SectionHead>
          <div className="reveal">
            <PackageCards service={video} />
          </div>
        </div>
      </section>

      <section className="section section-alt" id="care" aria-labelledby="care-title">
        <div className="wrap">
          <SectionHead
            number="04"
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
          <p className="pack-note reveal">
            {p.firstMonthFree} {p.thirdPartyYearly}
          </p>
        </div>
      </section>

      <section className="section" id="social" aria-labelledby="social-title">
        <div className="wrap">
          <SectionHead
            number="05"
            label={t.socialLabel}
            id="social-title"
            title={t.socialTitle}
            aside={
              <Link className="text-link reveal" href={localize(lang, `/services/${social.slug}`)}>
                {t.socialLink}
                <Icon name="arrow" />
              </Link>
            }
          >
            {t.socialSub}
          </SectionHead>
          <div className="reveal">
            <SocialPlanner />
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="included-title">
        <div className="wrap">
          <SectionHead number="06" label={t.includedLabel} id="included-title" title={t.includedTitle} />
          <div className="features reveal">
            {alwaysIncludedFor(lang).map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <p className="pack-note reveal">
            {t.payment} {p.thirdParty}
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="07" label={t.faqLabel} id="faq-title" title={t.faqTitle} />
          <FaqList items={faqs} />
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
        <PriceText>{t.bandSub}</PriceText>
      </CtaBand>
    </>
  );
}
