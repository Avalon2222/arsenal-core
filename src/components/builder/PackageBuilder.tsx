"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { betterOffer, BUNDLES, CARE, CARE_YEAR, cheapestFor, currencyOf, EMPTY_SELECTION, flat, LAUNCH_CLIENTS, formatMoney, formatMoneyShort, getBundle, launchOf, isEmptySelection, lineName, normalizeSelection, onceLaunch, POSTS, pricingFor, quote, regularOf, SINGLE, selectedServices, selectionLines, selectionTitle, selectionToParams, VIDEO } from "@/content/pricing";
import type { Amount, BundleId, CareId, Currency, PostCount, Price as PriceOf, Selection, SingleId, SocialPlan, VideoId } from "@/content/pricing";
import { DEFAULT_SOCIAL, SOCIAL_DAYS } from "@/content/pricing";
import type { ContactChannel } from "@/content/site";
import { whatsappLink } from "@/content/site";
import type { BuilderData } from "@/lib/builder";
import type { Lang } from "@/lib/i18n";
import { pickCurrency } from "@/lib/currency";
import { track } from "@/lib/track";
import { BriefWizard } from "../brief/BriefWizard";
import type { ServiceOption } from "../brief/BriefWizard";
import { CurrencySwitch, Price as Figure, useCurrency } from "../Currency";
import { CutTag, Deal, Was } from "../Deal";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { SectionHead } from "../SectionHead";
import { SocialPlanner } from "../social/SocialPlanner";

const TEXT = {
  en: {
    steps: ["Start with a package", "Single services", "AI Content", "Social media handling", "After launch"],
    stepSubs: ["Each package holds the base scope of the services it names. Or skip this and pick services one by one.", "Add any service on its own. Services already in your package are ticked for you.", "Short videos for Instagram Reels and TikTok, and regular posts for your feed, made with AI from your material, AI cost included. Pick either, both or neither.", `Daily Reels and posts for Instagram and TikTok, ${SOCIAL_DAYS[0]} to ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} days, published by us or by you. Paid once for the period.`, "The first month of care is free for everyone. After that, pick what suits you. Nothing is charged automatically."],
    noSocial: "No social media handling",
    noSocialSub: "Add it any time later.",
    withSocial: "Add social media handling",
    withSocialSub: "Set the length and the options below.",
    noBundle: "No package",
    noBundleSub: "Pick single services below instead.",
    included: "Included",
    inBundle: "In your package",
    noVideo: "No videos for now",
    noVideoSub: "You can always add them later.",
    videos: "Videos",
    posts: "Feed posts",
    noPosts: "No posts for now",
    noPostsSub: "You can always add them later.",
    summary: "Your package",
    empty: "Pick a package or a service to see the total.",
    onceTotal: "One-time total",
    regular: "Regular price",
    saving: "You save",
    launch: `Launch price, first ${LAUNCH_CLIENTS} clients`,
    perMonth: "per month",
    perYear: "per year",
    firstMonth: "First month free",
    notes: ["2 revision rounds guaranteed, extra rounds priced", "Errors in our work fixed free for 60 days", "Domain, hosting, WhatsApp and chatbot AI usage at cost"],
    continueBrief: "Continue to the brief",
    whatsapp: "Ask on WhatsApp",
    copy: "Copy link to this package",
    copied: "Link copied.",
    reset: "Start over",
    details: "Details",
    hide: "Hide",
    briefLabel: "The brief",
    briefTitle: "Send it as a brief.",
    briefSub: "Your choices travel with the brief, so the founder who replies already knows what you have in mind.",
    waIntro: "Hello, I put together a package on your website:",
    swapped: (name: string, saved: string) => `Now the ${name} package: the same services for ${saved} less.`,
    swappedSame: (name: string) => `Now the ${name} package: exactly the services you chose, under one name.`,
    offerMore: (extra: string, adds: string, worth: string, name: string) => `Add ${extra} and ${name} brings ${adds} too, worth ${worth} on its own.`,
    offerLess: (saved: string, adds: string, name: string) => `${name} costs ${saved} less and includes ${adds} as well.`,
    takeOffer: (name: string) => `Switch to ${name}`,
  },
  id: {
    steps: ["Mulai dari paket", "Layanan satuan", "AI Content", "Social media handling", "Setelah launch"],
    stepSubs: ["Setiap paket berisi scope dasar dari layanan yang disebutnya. Atau lewati, dan pilih layanan satu per satu.", "Tambahkan layanan mana pun secara terpisah. Layanan yang sudah ada di paket Anda otomatis tercentang.", "Video pendek untuk Instagram Reels dan TikTok, dan postingan biasa untuk feed, dibuat dengan AI dari bahan Anda, sudah termasuk biaya AI. Boleh pilih salah satu, dua-duanya, atau tidak sama sekali.", `Reels dan postingan harian untuk Instagram dan TikTok, ${SOCIAL_DAYS[0]} sampai ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} hari, diunggah oleh kami atau oleh Anda. Sekali bayar untuk periodenya.`, "Perawatan bulan pertama gratis untuk semua. Setelah itu pilih yang paling pas. Tidak ada tagihan otomatis."],
    noSocial: "Tanpa social media handling",
    noSocialSub: "Bisa ditambahkan kapan saja nanti.",
    withSocial: "Tambah social media handling",
    withSocialSub: "Atur durasi dan pilihannya di bawah.",
    noBundle: "Tanpa paket",
    noBundleSub: "Pilih layanan satuan di bawah saja.",
    included: "Termasuk",
    inBundle: "Ada di paket Anda",
    noVideo: "Belum perlu video",
    noVideoSub: "Bisa ditambahkan kapan saja nanti.",
    videos: "Video",
    posts: "Postingan feed",
    noPosts: "Belum perlu postingan",
    noPostsSub: "Bisa ditambahkan kapan saja nanti.",
    summary: "Paket Anda",
    empty: "Pilih paket atau layanan untuk melihat totalnya.",
    onceTotal: "Total sekali bayar",
    regular: "Harga normal",
    saving: "Anda hemat",
    launch: `Harga launching, ${LAUNCH_CLIENTS} klien pertama`,
    perMonth: "per bulan",
    perYear: "per tahun",
    firstMonth: "Bulan pertama gratis",
    notes: ["2 putaran revisi dijamin, putaran tambahan ada harganya", "Error dari kami diperbaiki gratis 60 hari", "Domain, hosting, WhatsApp, dan pemakaian AI chatbot sesuai biaya asli"],
    continueBrief: "Lanjut ke brief",
    whatsapp: "Tanya lewat WhatsApp",
    copy: "Salin link paket ini",
    copied: "Link tersalin.",
    reset: "Ulang dari awal",
    details: "Rincian",
    hide: "Tutup",
    briefLabel: "Brief",
    briefTitle: "Kirim sebagai brief.",
    briefSub: "Pilihan Anda ikut terkirim bersama brief, jadi founder yang membalas sudah tahu yang Anda bayangkan.",
    waIntro: "Halo, saya menyusun paket di website Anda:",
    swapped: (name: string, saved: string) => `Jadi paket ${name}: isinya sama, lebih hemat ${saved}.`,
    swappedSame: (name: string) => `Jadi paket ${name}: isinya persis layanan yang Anda pilih, dalam satu nama.`,
    offerMore: (extra: string, adds: string, worth: string, name: string) => `Tambah ${extra}, paket ${name} sudah termasuk ${adds}, yang satuannya ${worth}.`,
    offerLess: (saved: string, adds: string, name: string) => `Paket ${name} lebih murah ${saved} dan sudah termasuk ${adds}.`,
    takeOffer: (name: string) => `Pakai paket ${name}`,
  },
};

type Props = {
  initial: Selection;
  /** From a shared link: the currency its sender was looking at. */
  initialCurrency?: Currency;
  data: BuilderData;
  companyName: string;
  services: ServiceOption[];
  channels: ContactChannel[];
};

function Price({ price, lang, period, wasLabel }: { price: PriceOf; lang: Lang; period?: string; wasLabel?: string }) {
  if (price.IDR.launch < price.IDR.regular) return <Deal lang={lang} price={price} label={wasLabel ? pricingFor(lang).paidOnce : pricingFor(lang).from} wasLabel={wasLabel} period={period} size="sm" live />;
  return (
    <p className="bo-price">
      <b>
        <Figure of={launchOf(price)} />
      </b>
      {period ? <span>{period}</span> : null}
    </p>
  );
}

/**
 * The package builder: four steps on the left, a running total on the right (a compact bar at the
 * bottom on phones), then the brief form with the selection attached. The selection also lives in
 * the address bar, so a package can be shared or linked from a card.
 */
export function PackageBuilder({ initial, initialCurrency, data, companyName, services, channels }: Props) {
  const lang = useLang();
  const t = TEXT[lang];
  const p = pricingFor(lang);
  const [selection, setSelection] = useState<Selection>(() => cheapestFor(initial));
  // Set when a choice of single services turned out to be a package: the package replaces it and the saving is said out loud.
  const [swap, setSwap] = useState<{ bundle: BundleId; saved: Amount } | null>(null);
  const currency = useCurrency();
  useEffect(() => {
    if (initialCurrency) pickCurrency(initialCurrency, false);
  }, [initialCurrency]);
  const money = (value: number) => formatMoney(value, currency, lang);
  const short = (value: number) => formatMoneyShort(value, currency, lang);
  const [open, setOpen] = useState(false);
  // Once the brief section is on screen the bar steps aside: the brief shows the same selection.
  const [away, setAway] = useState(false);
  useEffect(() => {
    const brief = document.getElementById("brief");
    if (!brief || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        const hidden = Boolean(entry?.isIntersecting);
        setAway(hidden);
        if (hidden) setOpen(false);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    watcher.observe(brief);
    return () => watcher.disconnect();
  }, []);
  const [copied, setCopied] = useState(false);
  const both = useMemo(() => ({ IDR: quote(selection, "IDR"), USD: quote(selection, "USD") }), [selection]);
  const q = both[currency];
  const oncePrice: PriceOf = { IDR: { regular: both.IDR.onceRegular, launch: both.IDR.once }, USD: { regular: both.USD.onceRegular, launch: both.USD.once } };
  const empty = isEmptySelection(selection);
  const bundle = selection.bundle ? getBundle(selection.bundle) : undefined;
  const covered = useMemo(() => new Set(selectedServices(selection)), [selection]);
  const first = useRef(true);

  // The address bar follows the selection and the currency, without adding history entries.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const query = selectionToParams(selection);
    if (currency !== currencyOf(lang)) query.set("currency", currency);
    const params = query.toString();
    const url = `${window.location.pathname}${params ? `?${params}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", url);
  }, [selection, currency, lang]);

  // Every change is priced the cheapest way the price list allows: services that add up to a package become that package.
  const update = useCallback(
    (patch: Partial<Selection>, label: string) => {
      const asChosen = normalizeSelection({ ...selection, ...patch });
      const best = cheapestFor(asChosen);
      const saved: Amount = { IDR: onceLaunch(asChosen, "IDR") - onceLaunch(best, "IDR"), USD: onceLaunch(asChosen, "USD") - onceLaunch(best, "USD") };
      setSwap(best.bundle && best.bundle !== asChosen.bundle ? { bundle: best.bundle, saved } : null);
      setSelection(best);
      track("package_click", label);
    },
    [selection],
  );

  const pickBundle = (id: BundleId | null) => update({ bundle: id }, id ? `bundle:${id}` : "bundle:none");
  // Unticking a service that sits inside the package takes the package apart; what is left is priced again.
  const toggleService = (id: SingleId) => {
    const has = covered.has(id);
    const all = selectedServices(selection);
    update({ bundle: has ? null : selection.bundle, services: has ? all.filter((item) => item !== id) : [...selection.services, id] }, `${has ? "remove" : "add"}:${id}`);
  };
  const offer = useMemo(() => betterOffer(selection, currency), [selection, currency]);
  const takeOffer = () => {
    if (offer) update(offer.selection, `offer:${offer.bundle}`);
  };
  const pickVideo = (id: VideoId) => update({ video: id }, `video:${id}`);
  const pickPosts = (count: PostCount | null) => update({ posts: count }, `posts:${count ?? "none"}`);
  const pickCare = (id: CareId) => update({ care: id }, `care:${id}`);
  const pickSocial = (plan: SocialPlan | null) => update({ social: plan }, plan ? `social:${plan.days}x${plan.daily}` : "social:none");
  const reset = () => update(EMPTY_SELECTION, "reset");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const whatsappText = `${t.waIntro}\n${selectionLines(selection, lang, currency).join("\n")}`;
  const whatsapp = channels.some((channel) => channel.kind === "whatsapp") ? whatsappLink(lang, whatsappText) : "";

  const summaryBody = (
    <>
      <p className="bo-sum-title">{empty ? t.summary : selectionTitle(selection, lang)}</p>
      {empty ? (
        <p className="bo-sum-empty">{t.empty}</p>
      ) : (
        <ul className="bo-lines">
          {q.lines.map((line) => (
            <li key={line.id}>
              <span>{lineName(line, lang)}</span>
              <b>
                {money(line.launch)}
                {line.period !== "once" ? <small> {line.period === "month" ? `/${lang === "id" ? "bln" : "mo"}` : `/${lang === "id" ? "thn" : "yr"}`}</small> : null}
              </b>
            </li>
          ))}
          {selection.care === "payg" ? (
            <li className="bo-line-note">
              <span>{p.care.payg.name}</span>
              <b>
                {money(0)}
                <small> · {lang === "id" ? "mulai" : "from"} {money(CARE.payg.perChange[currency])} {p.perChange}</small>
              </b>
            </li>
          ) : null}
        </ul>
      )}
      {!empty ? (
        <div className="bo-totals">
          {q.once ? (
            <div className="bo-total">
              <span>{t.onceTotal}</span>
              <div>
                {q.saved ? <Was key={q.onceRegular} amount={regularOf(oncePrice)} lang={lang} live /> : null}
                <b key={q.once} className="bo-total-figure">
                  {money(q.once)}
                </b>
              </div>
            </div>
          ) : null}
          {q.monthly ? (
            <div className="bo-total bo-total-sub">
              <span>{t.perMonth}</span>
              <div>
                <b>{money(q.monthly)}</b>
                {selection.care === "monthly" ? <small>{t.firstMonth}</small> : null}
              </div>
            </div>
          ) : null}
          {q.yearly ? (
            <div className="bo-total bo-total-sub">
              <span>{t.perYear}</span>
              <div>
                <b>{money(q.yearly)}</b>
              </div>
            </div>
          ) : null}
          {q.saved ? (
            <div className="bo-saving" key={q.saved}>
              <span>
                {t.saving} <CutTag price={oncePrice} />
              </span>
              <b>{money(q.saved)}</b>
              <small>{t.launch}</small>
            </div>
          ) : null}
        </div>
      ) : null}
      {swap && selection.bundle === swap.bundle ? (
        <p className="bo-tip bo-tip-done" role="status">
          <Icon name="check" />
          <span>{swap.saved[currency] > 0 ? t.swapped(p.bundles[swap.bundle].name, money(swap.saved[currency])) : t.swappedSame(p.bundles[swap.bundle].name)}</span>
        </p>
      ) : null}
      {offer ? (
        <div className="bo-tip">
          <Icon name="spark" />
          <span>
            {offer.extra > 0
              ? t.offerMore(money(offer.extra), offer.adds.map((id) => p.single[id]).join(" + "), money(offer.worth), p.bundles[offer.bundle].name)
              : t.offerLess(money(-offer.extra), offer.adds.map((id) => p.single[id]).join(" + "), p.bundles[offer.bundle].name)}
            <button type="button" className="text-link" onClick={takeOffer}>
              {t.takeOffer(p.bundles[offer.bundle].name)}
              <Icon name="arrow" />
            </button>
          </span>
        </div>
      ) : null}
      <ul className="bo-notes">
        {t.notes.map((note) => (
          <li key={note}>
            <Icon name="check" />
            {note}
          </li>
        ))}
      </ul>
      <div className="bo-actions">
        <a className="btn btn-primary btn-block" href="#brief" onClick={() => setOpen(false)}>
          {t.continueBrief}
          <Icon name="arrow-down" />
        </a>
        {whatsapp ? (
          <a className="btn btn-block" href={whatsapp} target="_blank" rel="noopener" onClick={() => track("cta", "whatsapp")}>
            <Icon name="whatsapp" />
            <span>{t.whatsapp}</span>
          </a>
        ) : null}
        <div className="bo-minor">
          <button type="button" className="text-link" onClick={() => void copyLink()}>
            <Icon name="copy" />
            {copied ? t.copied : t.copy}
          </button>
          {!empty ? (
            <button type="button" className="text-link" onClick={reset}>
              <Icon name="close" />
              {t.reset}
            </button>
          ) : null}
        </div>
      </div>
    </>
  );

  return (
    <>
      <section className="section section-tight builder" id="builder" aria-label={t.summary}>
        <div className="wrap bo-grid">
          <div className="bo-steps">
            <CurrencySwitch className="bo-currency" />
            {/* Step 1: a package, or none */}
            <fieldset className="bo-step">
              <legend>
                <span className="bo-num">01</span>
                <span>
                  <b>{t.steps[0]}</b>
                  <small>{t.stepSubs[0]}</small>
                </span>
              </legend>
              <div className="bo-options bo-options-bundles" role="radiogroup">
                {BUNDLES.map((item) => {
                  const words = p.bundles[item.id];
                  const active = selection.bundle === item.id;
                  return (
                    <label key={item.id} className={`bo-opt${active ? " is-on" : ""}${item.featured ? " is-featured" : ""}`}>
                      <input type="radio" name="bundle" value={item.id} checked={active} onChange={() => pickBundle(item.id)} />
                      {item.featured ? <span className="bo-flag">{p.recommended}</span> : null}
                      <span className="bo-opt-head">
                        <span className="bo-opt-name">{words.name}</span>
                        <span className="bo-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                      <span className="bo-opt-sub">{words.tagline}</span>
                      <Price price={item.price} lang={lang} />
                      <span className="bo-opt-list">
                        {item.services.map((id) => (
                          <span key={id}>{p.single[id]}</span>
                        ))}
                      </span>
                    </label>
                  );
                })}
                <label className={`bo-opt bo-opt-none${selection.bundle === null ? " is-on" : ""}`}>
                  <input type="radio" name="bundle" value="" checked={selection.bundle === null} onChange={() => pickBundle(null)} />
                  <span className="bo-opt-head">
                    <span className="bo-opt-name">{t.noBundle}</span>
                    <span className="bo-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  </span>
                  <span className="bo-opt-sub">{t.noBundleSub}</span>
                </label>
              </div>
            </fieldset>

            {/* Step 2: single services */}
            <fieldset className="bo-step">
              <legend>
                <span className="bo-num">02</span>
                <span>
                  <b>{t.steps[1]}</b>
                  <small>{t.stepSubs[1]}</small>
                </span>
              </legend>
              <div className="bo-options">
                {data.services.map((item) => {
                  const inBundle = Boolean(bundle && (bundle.services as string[]).includes(item.id));
                  const active = covered.has(item.id);
                  return (
                    <label key={item.id} className={`bo-opt${active ? " is-on" : ""}${inBundle ? " is-inpack" : ""}`}>
                      <input type="checkbox" name="services" value={item.id} checked={active} onChange={() => toggleService(item.id)} />
                      <span className="bo-opt-head">
                        <span className="bo-opt-name">{item.name}</span>
                        <span className="bo-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                      <span className="bo-opt-sub">{item.bestFor}</span>
                      {inBundle ? <span className="bo-locked">{t.inBundle}</span> : <Price price={SINGLE[item.id]} lang={lang} />}
                      <span className="bo-opt-meta">
                        <Icon name="clock" />
                        {item.meta}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 3: AI Content, its videos and its feed posts */}
            <fieldset className="bo-step">
              <legend>
                <span className="bo-num">03</span>
                <span>
                  <b>{t.steps[2]}</b>
                  <small>{t.stepSubs[2]}</small>
                </span>
              </legend>
              <p className="bo-group" id="bo-videos">
                {t.videos}
              </p>
              <div className="bo-options" role="radiogroup" aria-labelledby="bo-videos">
                <label className={`bo-opt bo-opt-none${selection.video === "none" ? " is-on" : ""}`}>
                  <input type="radio" name="video" value="none" checked={selection.video === "none"} onChange={() => pickVideo("none")} />
                  <span className="bo-opt-head">
                    <span className="bo-opt-name">{t.noVideo}</span>
                    <span className="bo-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  </span>
                  <span className="bo-opt-sub">{t.noVideoSub}</span>
                </label>
                {data.video.map((item) => {
                  const active = selection.video === item.id;
                  return (
                    <label key={item.id} className={`bo-opt${active ? " is-on" : ""}`}>
                      <input type="radio" name="video" value={item.id} checked={active} onChange={() => pickVideo(item.id)} />
                      <span className="bo-opt-head">
                        <span className="bo-opt-name">{item.name}</span>
                        <span className="bo-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                      <span className="bo-opt-sub">{item.bestFor}</span>
                      <Price price={VIDEO[item.id].price} lang={lang} period={item.id === "monthly" ? t.perMonth : undefined} />
                      <span className="bo-opt-meta">
                        <Icon name="clock" />
                        {item.meta}
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="bo-group" id="bo-posts">
                {t.posts}
              </p>
              <div className="bo-options" role="radiogroup" aria-labelledby="bo-posts">
                <label className={`bo-opt bo-opt-none${selection.posts ? "" : " is-on"}`}>
                  <input type="radio" name="posts" value="none" checked={!selection.posts} onChange={() => pickPosts(null)} />
                  <span className="bo-opt-head">
                    <span className="bo-opt-name">{t.noPosts}</span>
                    <span className="bo-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  </span>
                  <span className="bo-opt-sub">{t.noPostsSub}</span>
                </label>
                {data.posts.map((item) => {
                  const active = selection.posts === item.count;
                  return (
                    <label key={item.id} className={`bo-opt${active ? " is-on" : ""}`}>
                      <input type="radio" name="posts" value={item.count} checked={active} onChange={() => pickPosts(item.count)} />
                      <span className="bo-opt-head">
                        <span className="bo-opt-name">{item.name}</span>
                        <span className="bo-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                      <span className="bo-opt-sub">{item.bestFor}</span>
                      <Price price={POSTS[item.count]} lang={lang} />
                      <span className="bo-opt-meta">
                        <Icon name="copy" />
                        {item.meta}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 4: social media handling */}
            <fieldset className="bo-step">
              <legend>
                <span className="bo-num">04</span>
                <span>
                  <b>{t.steps[3]}</b>
                  <small>{t.stepSubs[3]}</small>
                </span>
              </legend>
              <div className="bo-options" role="radiogroup">
                <label className={`bo-opt bo-opt-none${selection.social ? "" : " is-on"}`}>
                  <input type="radio" name="social" value="none" checked={!selection.social} onChange={() => pickSocial(null)} />
                  <span className="bo-opt-head">
                    <span className="bo-opt-name">{t.noSocial}</span>
                    <span className="bo-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  </span>
                  <span className="bo-opt-sub">{t.noSocialSub}</span>
                </label>
                <label className={`bo-opt${selection.social ? " is-on" : ""}`}>
                  <input type="radio" name="social" value="on" checked={Boolean(selection.social)} onChange={() => pickSocial(DEFAULT_SOCIAL)} />
                  <span className="bo-opt-head">
                    <span className="bo-opt-name">{t.withSocial}</span>
                    <span className="bo-tick" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  </span>
                  <span className="bo-opt-sub">{t.withSocialSub}</span>
                  <span className="bo-opt-meta">
                    <Icon name="calendar" />
                    {p.social.days(SOCIAL_DAYS[0])} – {p.social.days(SOCIAL_DAYS[SOCIAL_DAYS.length - 1])}
                  </span>
                </label>
              </div>
              {selection.social ? (
                <div className="bo-social">
                  <SocialPlanner variant="embedded" value={selection.social} onChange={pickSocial} />
                </div>
              ) : null}
            </fieldset>

            {/* Step 5: care */}
            <fieldset className="bo-step">
              <legend>
                <span className="bo-num">05</span>
                <span>
                  <b>{t.steps[4]}</b>
                  <small>{t.stepSubs[4]}</small>
                </span>
              </legend>
              <div className="bo-options" role="radiogroup">
                {data.care.map((item) => {
                  const active = selection.care === item.id;
                  return (
                    <label key={item.id} className={`bo-opt${active ? " is-on" : ""}${item.id === "yearly" ? " is-featured" : ""}`}>
                      <input type="radio" name="care" value={item.id} checked={active} onChange={() => pickCare(item.id)} />
                      {item.id === "yearly" ? <span className="bo-flag">{p.recommended}</span> : null}
                      <span className="bo-opt-head">
                        <span className="bo-opt-name">{item.name}</span>
                        <span className="bo-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                      <span className="bo-opt-sub">{item.bestFor}</span>
                      {item.id === "payg" ? (
                        <p className="bo-price">
                          <b>{money(0)}</b>
                          <span>
                            {lang === "id" ? "mulai" : "from"} {money(CARE.payg.perChange[currency])} {p.perChange}
                          </span>
                        </p>
                      ) : item.id === "monthly" ? (
                        <Price price={flat(CARE.monthly.price)} lang={lang} period={t.perMonth} />
                      ) : (
                        <Price price={CARE_YEAR} lang={lang} period={t.perYear} wasLabel={p.paidMonthly} />
                      )}
                      <span className="bo-opt-meta">
                        <Icon name={item.id === "payg" ? "check" : item.id === "monthly" ? "clock" : "shield"} />
                        {item.meta}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <aside className="bo-summary" aria-live="polite">
            <div className="bo-card">{summaryBody}</div>
          </aside>
        </div>

        {/* Phones: a small bar with the total, which opens the summary as a short sheet. */}
        {open ? <button type="button" className="bo-backdrop" aria-label={t.hide} onClick={() => setOpen(false)} /> : null}
        <div className={`bo-bar${open ? " is-open" : ""}${away ? " is-away" : ""}`} aria-hidden={away}>
          <button type="button" className="bo-bar-toggle" aria-expanded={open} aria-controls="bo-sheet" onClick={() => setOpen((value) => !value)}>
            <span className="bo-bar-text">
              <small>{empty ? t.summary : selectionTitle(selection, lang)}</small>
              <b>
                {empty ? t.empty : [q.once ? short(q.once) : "", q.monthly ? `${short(q.monthly)}/${lang === "id" ? "bln" : "mo"}` : "", q.yearly ? `${short(q.yearly)}/${lang === "id" ? "thn" : "yr"}` : ""].filter(Boolean).join(" + ")}
                {q.saved ? <CutTag price={oncePrice} /> : null}
              </b>
            </span>
            <span className="bo-bar-btn">
              {open ? t.hide : t.details}
              <Icon name="chevron" />
            </span>
          </button>
          <div id="bo-sheet" className="bo-sheet" hidden={!open}>
            <div className="bo-card">{summaryBody}</div>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="brief" aria-labelledby="brief-title">
        <div className="wrap">
          <SectionHead number="06" label={t.briefLabel} id="brief-title" title={t.briefTitle}>
            {t.briefSub}
          </SectionHead>
          <div className="bo-brief">
            <BriefWizard companyName={companyName} services={services} channels={channels} selection={empty ? null : selection} changeHref="#builder" />
          </div>
        </div>
      </section>
    </>
  );
}
