import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { notFound } from "next/navigation";
import { ChatLauncher } from "@/components/ChatLauncher";
import { CtaBand } from "@/components/CtaBand";
import { Price } from "@/components/Currency";
import { CutTag, Was } from "@/components/Deal";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PackageCards } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { SocialPlanner } from "@/components/social/SocialPlanner";
import { Steps } from "@/components/Steps";
import { WorkCard } from "@/components/WorkCard";
import { BUNDLES, currencyOf, discountOf, launchOf, NOTHING, pricingFor, regularOf, SOCIAL_DAYS } from "@/content/pricing";
import { articlePath, articles } from "@/content/articles";
import { nichePages, nichePath, nicheText } from "@/content/niche";
import { getServiceFor, services, servicesFor } from "@/content/services";
import { site } from "@/content/site";
import { relatedWork } from "@/content/work";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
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
    startCare: "Choose a care option",
    start: "Start a project",
    startVideo: "Order AI Content",
    startPlan: "Set the length and see the price",
    seePackages: "See the price",
    from: "From",
    perVideo: "per video",
    perDays: (n: number) => `for ${n} days`,
    noSubscription: "No subscription",
    billing: "Billing",
    commitment: "Commitment",
    delivery: "Delivery",
    pricing: "Pricing",
    flat: "Per change, monthly or yearly",
    perUnit: "Per piece, or videos by the month",
    perPeriod: `Once per period, ${SOCIAL_DAYS[0]} to ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} days`,
    fixed: "Published, fixed in writing",
    ownership: "Ownership",
    yours: "100% yours",
    getLabel: "What you get",
    demoLabel: "Live demo",
    demoTitle: "You are already",
    demoEm: "talking to one.",
    demoText:
      "The Quartermaster on this site is the product. It answers from our service list and policies, replies in two languages, and admits it when a question is outside what it knows. Yours would do the same with your information.",
    demoAsks: ["What can a WhatsApp chatbot do?", "Berapa lama bikin chatbot?", "What is the capital of France?"],
    fitLabel: "Good fit",
    fitTitle: "This is for you if…",
    fitSub: "Not sure it applies? Describe your situation in the brief and we will tell you honestly.",
    plans: "After launch",
    packages: "Price",
    videos: "Options",
    planner: "Your plan",
    plansTitle: "Three ways to keep it running. None of them required.",
    packagesTitle: "One published price. Upgrades when you want them.",
    videosTitle: "Videos and posts, each with its price.",
    plannerTitle: "Slide the length. Watch the price.",
    plannerSub: `From ${SOCIAL_DAYS[0]} to ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} days, one or two pieces of content a day, published by us or by you. Everything you choose here travels with your brief, and a founder confirms it in writing before the first post.`,
    plansSub: "The first month is free for everyone and nothing is charged automatically. Pick what suits you after that; everything stays in your accounts either way.",
    packagesSub: "The start-from price covers the base scope below. Add what you need from the upgrades and it is priced in your blueprint before any work begins.",
    videosSub: "Order videos, posts or both, alone or added to any package. The more posts you take at once, the less each one costs. Everything is made with AI from your material and delivered ready to post.",
    upgradesTitle: "Often added on top",
    upgradesSub: "Each upgrade is priced in your blueprint, before work starts.",
    inBundles: "Also part of",
    inBundlesSub: "Buying several services together costs less than buying them one by one.",
    note: "Third-party costs such as a domain, paid hosting or AI usage are billed at cost, with no markup.",
    videoNote: "The prices already include the AI cost. A premium AI video model costs extra, and you see that price before you agree.",
    compareAll: "See all prices",
    build: "Build my package",
    reels: "Our own content",
    reelsTitle: "See how we do it",
    reelsEm: "on our own accounts.",
    reelsText: "Everything we post for the studio is made the same way we would make yours: a hook that lands at once, text that reads on a phone, and a clear next step at the end.",
    processLabel: "Process",
    processTitle: "How it goes from brief to launch.",
    processSub: "The clock on every delivery time starts when you approve the blueprint.",
    practice: "In practice",
    keepRunning: "Demos we keep running.",
    builtBefore: "We have built this before.",
    allWork: "All work",
    keepSub: "Every concept project on this site stays live, updated and watched by us, exactly the way your product would be on a care plan.",
    builtSub: "Concept projects for businesses like yours. All live, so you can try them right now.",
    questions: "Questions",
    finePrint: (name: string) => `${name}: the fine print.`,
    readLabel: "Articles",
    readTitle: "Read first, decide later.",
    nicheLabel: "By business",
    nicheTitle: "What your kind of business needs.",
    also: "Also from the studio",
    pairs: "Pairs well with.",
    bandTitle: "Ready when you are.",
    bandEm: "The price is already on the table.",
    bandCare: "Pick the care option that suits you in the package builder, or tell us what needs looking after and we recommend one.",
    bandPlan: "Set the length and the options above, send the brief with your plan attached, and the first piece goes out within three working days of your materials arriving.",
    bandProject: "Add this to your package, see the total at once, and send the brief with your choices attached. A founder replies within one working day.",
  },
  id: {
    services: "Layanan",
    startCare: "Pilih opsi perawatan",
    start: "Mulai proyek",
    startVideo: "Pesan AI Content",
    startPlan: "Atur durasinya dan lihat harganya",
    seePackages: "Lihat harganya",
    from: "Mulai",
    perVideo: "per video",
    perDays: (n: number) => `untuk ${n} hari`,
    noSubscription: "Tanpa langganan",
    billing: "Pembayaran",
    commitment: "Komitmen",
    delivery: "Pengerjaan",
    pricing: "Harga",
    flat: "Per perubahan, bulanan, atau tahunan",
    perUnit: "Per konten, atau video bulanan",
    perPeriod: `Sekali per periode, ${SOCIAL_DAYS[0]} sampai ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} hari`,
    fixed: "Tertera, dikunci tertulis",
    ownership: "Kepemilikan",
    yours: "100% milik Anda",
    getLabel: "Yang Anda dapat",
    demoLabel: "Demo live",
    demoTitle: "Anda sebenarnya sudah",
    demoEm: "ngobrol dengan salah satunya.",
    demoText:
      "Quartermaster di situs ini adalah produknya. Ia menjawab dari daftar layanan dan kebijakan kami, membalas dalam dua bahasa, dan mengaku kalau pertanyaannya di luar pengetahuannya. Asisten Anda akan bekerja sama persis, dengan informasi bisnis Anda.",
    demoAsks: ["Chatbot WhatsApp bisa apa saja?", "How long does a chatbot take?", "Apa ibu kota Prancis?"],
    fitLabel: "Cocok untuk",
    fitTitle: "Ini untuk Anda kalau…",
    fitSub: "Belum yakin cocok? Ceritakan situasi Anda di brief, dan kami jawab dengan jujur.",
    plans: "Setelah launch",
    packages: "Harga",
    videos: "Pilihan",
    planner: "Rencana Anda",
    plansTitle: "Tiga cara menjaganya tetap jalan. Tidak ada yang wajib.",
    packagesTitle: "Satu harga yang tertera. Upgrade kalau Anda mau.",
    videosTitle: "Video dan postingan, semua ada harganya.",
    plannerTitle: "Geser durasinya. Lihat harganya.",
    plannerSub: `Dari ${SOCIAL_DAYS[0]} sampai ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} hari, satu atau dua konten per hari, diunggah oleh kami atau oleh Anda. Semua yang Anda pilih di sini ikut terkirim bersama brief, dan founder memastikannya secara tertulis sebelum konten pertama tayang.`,
    plansSub: "Bulan pertama gratis untuk semua, dan tidak ada tagihan otomatis. Setelah itu pilih yang paling pas; apa pun pilihannya, semuanya tetap ada di akun Anda.",
    packagesSub: "Harga mulai dari mencakup scope dasar di bawah ini. Tambahkan yang Anda butuhkan dari daftar upgrade, dan harganya dihitung di blueprint sebelum pekerjaan dimulai.",
    videosSub: "Pesan video, postingan, atau dua-duanya, sendiri atau ditambahkan ke paket mana pun. Makin banyak postingan sekaligus, makin hemat per postingannya. Semuanya dibuat dengan AI dari bahan Anda dan diserahkan siap posting.",
    upgradesTitle: "Yang sering ditambahkan",
    upgradesSub: "Setiap upgrade dihitung di blueprint Anda, sebelum pekerjaan dimulai.",
    inBundles: "Juga termasuk dalam",
    inBundlesSub: "Membeli beberapa layanan sekaligus lebih hemat daripada satu per satu.",
    note: "Biaya pihak ketiga seperti domain, hosting berbayar, atau pemakaian AI ditagih sesuai biaya asli, tanpa markup.",
    videoNote: "Harganya sudah termasuk biaya AI. Model video AI premium ada biaya tambahannya, dan Anda melihat harganya sebelum setuju.",
    compareAll: "Lihat semua harga",
    build: "Susun paket saya",
    reels: "Konten kami sendiri",
    reelsTitle: "Lihat cara kami membuatnya",
    reelsEm: "di akun kami sendiri.",
    reelsText: "Semua yang kami posting untuk studio dibuat dengan cara yang sama seperti untuk Anda: hook yang langsung kena, teks yang terbaca di HP, dan langkah berikutnya yang jelas di akhir.",
    processLabel: "Proses",
    processTitle: "Dari brief sampai launch.",
    processSub: "Hitungan waktu pengerjaan dimulai saat Anda menyetujui blueprint.",
    practice: "Dalam praktik",
    keepRunning: "Demo yang terus kami jalankan.",
    builtBefore: "Kami sudah pernah membangunnya.",
    allWork: "Semua karya",
    keepSub: "Setiap proyek konsep di situs ini tetap live, diperbarui, dan kami pantau, persis seperti produk Anda nanti di paket perawatan.",
    builtSub: "Proyek konsep untuk bisnis seperti milik Anda. Semuanya live, jadi bisa langsung dicoba.",
    questions: "Pertanyaan",
    finePrint: (name: string) => `${name}: detail kecilnya.`,
    readLabel: "Artikel",
    readTitle: "Baca dulu, putuskan nanti.",
    nicheLabel: "Per jenis usaha",
    nicheTitle: "Yang dibutuhkan jenis usaha Anda.",
    also: "Juga dari studio kami",
    pairs: "Cocok dipadukan dengan.",
    bandTitle: "Siap kapan pun Anda siap.",
    bandEm: "Harganya sudah di depan mata.",
    bandCare: "Pilih opsi perawatan yang pas di penyusun paket, atau ceritakan apa yang perlu dirawat dan kami rekomendasikan satu.",
    bandPlan: "Atur durasi dan pilihannya di atas, kirim brief bersama rencana Anda, dan konten pertama tayang dalam tiga hari kerja setelah bahan Anda kami terima.",
    bandProject: "Tambahkan ini ke paket Anda, lihat totalnya langsung, dan kirim brief bersama pilihan Anda. Founder membalas dalam satu hari kerja.",
  },
};

/** Page titles for search results, in the words people type. Without an entry the service name is used. */
const searchTitles: Record<Lang, Record<string, string>> = {
  en: {
    websites: "Website Design & Landing Pages, Live in Days",
    "ai-chatbots": "AI Chatbots for WhatsApp & Your Website",
    "data-dashboards": "Data Analytics & Dashboards From Your Excel Files",
    automation: "Workflow Optimization & Business Automation",
    "promo-videos": "AI Content: Reels, TikTok Videos & Feed Posts",
    "social-media": "Social Media Management: Daily Posts & Reels",
    "care-plans": "Website Maintenance Plans, Monthly or Yearly",
  },
  id: {
    websites: "Jasa Pembuatan Website & Landing Page",
    "ai-chatbots": "Jasa Chatbot AI & WhatsApp untuk Bisnis",
    "data-dashboards": "Jasa Data Analytics & Dashboard dari Excel",
    automation: "Workflow Optimization: Jasa Otomasi Bisnis",
    "promo-videos": "AI Content: Jasa Video Reels & Postingan Feed",
    "social-media": "Jasa Admin Sosmed: Konten Harian Instagram & TikTok",
    "care-plans": "Jasa Maintenance Website, Bulanan atau Tahunan",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const service = getServiceFor(lang, slug);
  if (!service) return {};
  return pageMeta({ title: searchTitles[lang][service.slug] ?? service.name, description: `${service.tagline} ${service.summary}`, path: `/services/${service.slug}`, lang });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const service = getServiceFor(lang, slug);
  if (!service) notFound();

  const monthly = service.billing === "monthly";
  const unit = service.billing === "unit";
  const plan = service.billing === "plan";
  const project = service.billing === "project";
  const p = pricingFor(lang);
  const related = relatedWork(lang, service.slug, service.work).slice(0, 3);
  const others = servicesFor(lang).filter((other) => other.slug !== service.slug);
  const reading = articles.filter((article) => article.service === service.slug).slice(0, 6);
  const base = service.packages.find((pack) => pack.price);
  const bundles = project ? BUNDLES.filter((bundle) => (bundle.services as string[]).includes(service.slug)) : [];
  const buildHref = monthly ? "/build?care=monthly" : unit ? "/build?video=one" : plan ? "/build?social=30x1" : `/build?services=${service.slug}`;
  const priceLine = monthly ? (
    <>
      <Price of={NOTHING} /> · {t.noSubscription.toLowerCase()}
    </>
  ) : base?.price ? (
    <>
      {t.from} <Price of={launchOf(base.price)} />
      {unit ? ` ${t.perVideo}` : plan ? ` ${t.perDays(SOCIAL_DAYS[0])}` : ""}
    </>
  ) : null;
  // Search engines get the currency the page opens with.
  const currency = currencyOf(lang);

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
      description: pack.bestFor,
      ...(pack.price ? { price: pack.price[currency].launch, priceCurrency: currency } : {}),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <FaqSchema items={service.faqs} lang={lang} />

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
          {plan ? (
            <a className="btn btn-primary" href="#packages">
              {t.startPlan}
              <Icon name="arrow-down" />
            </a>
          ) : (
            <>
              <Link className="btn btn-primary" href={to(buildHref)}>
                {monthly ? t.startCare : unit ? t.startVideo : t.start}
                <Icon name="arrow" className="ic-move" />
              </Link>
              <a className="btn" href="#packages">
                {t.seePackages}
                <Icon name="arrow-down" />
              </a>
            </>
          )}
        </div>
        <dl className="meta-row reveal" data-delay="4">
          <div>
            <dt>{t.pricing}</dt>
            <dd>
              {base?.price && discountOf(base.price[currency]) ? (
                <span className="meta-was deal-mini">
                  <Was amount={regularOf(base.price)} lang={lang} /> <CutTag price={base.price} />
                </span>
              ) : null}
              {priceLine}
            </dd>
          </div>
          <div>
            <dt>{monthly ? t.commitment : t.delivery}</dt>
            <dd>{service.timeline}</dd>
          </div>
          <div>
            <dt>{t.billing}</dt>
            <dd>{monthly ? t.flat : unit ? t.perUnit : plan ? t.perPeriod : t.fixed}</dd>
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

      {unit && site.social.length ? (
        <section className="section section-tight" aria-labelledby="reels-title" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="demo reveal">
              <div>
                <p className="label">{t.reels}</p>
                <h2 id="reels-title">
                  {t.reelsTitle} <em>{t.reelsEm}</em>
                </h2>
                <p>{t.reelsText}</p>
              </div>
              <div className="cta-row">
                {site.social.map((profile) => (
                  <a key={profile.href} className="btn" href={profile.href} target="_blank" rel="noopener">
                    <Icon name={profile.kind} />
                    {profile.label}
                  </a>
                ))}
              </div>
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
          <SectionHead number="03" label={monthly ? t.plans : unit ? t.videos : plan ? t.planner : t.packages} id="packages-title" title={monthly ? t.plansTitle : unit ? t.videosTitle : plan ? t.plannerTitle : t.packagesTitle}>
            {monthly ? t.plansSub : unit ? t.videosSub : plan ? t.plannerSub : t.packagesSub}
          </SectionHead>
          <div className={project ? "pack-pair reveal" : "reveal"}>
            {plan ? <SocialPlanner /> : <PackageCards service={service} note />}
            {service.upgrades.length ? (
              <aside className="upgrades" aria-labelledby="upgrades-title">
                <p className="label" id="upgrades-title">
                  {t.upgradesTitle}
                </p>
                <ul className="checks">
                  {service.upgrades.map((item) => (
                    <li key={item}>
                      <Icon name="plus" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="upgrades-note">{t.upgradesSub}</p>
                {bundles.length ? (
                  <div className="in-bundles">
                    <p className="label">{t.inBundles}</p>
                    <ul>
                      {bundles.map((bundle) => (
                        <li key={bundle.id}>
                          <Link href={to(`/pricing#bundle-${bundle.id}`)}>{p.bundles[bundle.id].name}</Link>
                          <span className="deal-mini">
                            <Was amount={regularOf(bundle.price)} lang={lang} /> <CutTag price={bundle.price} />
                            <strong>
                              <Price of={launchOf(bundle.price)} />
                            </strong>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="upgrades-note">{t.inBundlesSub}</p>
                  </div>
                ) : null}
                <Link className="btn btn-block" href={to(buildHref)}>
                  <Icon name="sliders" />
                  {t.build}
                </Link>
              </aside>
            ) : null}
          </div>
          {plan ? null : (
            <p className="pack-note reveal">
              {monthly ? `${p.firstMonthFree} ` : ""}
              {service.billing === "unit" ? t.videoNote : t.note} <Link href={to("/pricing")}>{t.compareAll}</Link>.
            </p>
          )}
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
              {monthly ? t.keepSub : t.builtSub}
            </SectionHead>
            <div className="work-grid reveal">
              {related.map((item) => (
                <WorkCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* A service without related projects has one section less: the number and the background follow. */}
      <section className={`section${(related.length ? !monthly : monthly) ? " section-alt" : ""}`} aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number={String((monthly ? 4 : 5) + (related.length ? 1 : 0)).padStart(2, "0")} label={t.questions} id="faq-title" title={t.finePrint(service.shortName)} />
          <FaqList items={service.faqs} />
        </div>
      </section>

      {service.slug === "websites" ? (
        <section className="section section-tight" aria-labelledby="niche-title">
          <div className="wrap">
            <SectionHead label={t.nicheLabel} id="niche-title" title={t.nicheTitle} />
            <div className="features reveal">
              {nichePages
                .filter((page) => page.slug)
                .map((page) => {
                  const words = nicheText(lang, page.slug);
                  return (
                    <div key={page.slug} className="feature">
                      <h3>
                        <Link className="text-link" href={to(nichePath(page.slug))}>
                          {words.crumb}
                          <Icon name="arrow" />
                        </Link>
                      </h3>
                      <p>{words.card}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      ) : null}

      {reading.length ? (
        <section className="section section-tight" aria-labelledby="read-title">
          <div className="wrap">
            <SectionHead label={t.readLabel} id="read-title" title={t.readTitle} />
            <div className="features reveal">
              {reading.map((article) => (
                <div key={article.slug} className="feature">
                  <h3 className="article-name">
                    <Link href={to(articlePath(article.slug))}>{article[lang].title}</Link>
                  </h3>
                  <p>{article[lang].description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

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
        href={buildHref}
        cta={t.build}
        title={
          <>
            {t.bandTitle} <em>{t.bandEm}</em>
          </>
        }
      >
        {monthly ? t.bandCare : plan ? t.bandPlan : t.bandProject}
      </CtaBand>
    </>
  );
}
