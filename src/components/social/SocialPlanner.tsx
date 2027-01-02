"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DEFAULT_SOCIAL, discountOf, formatMoney, LAUNCH_CLIENTS, launchOf, normalizeSocial, pricingFor, regularOf, selectionToParams, SOCIAL, SOCIAL_DAYS, SOCIAL_TERMS, socialCounts, socialFromParams, socialPrice, socialProfilePaid, socialTitle } from "@/content/pricing";
import type { SocialDaily, SocialDays, SocialPlan, SocialUpload } from "@/content/pricing";
import { site, whatsappLink } from "@/content/site";
import { localize } from "@/lib/i18n";
import { track } from "@/lib/track";
import { CurrencySwitch, Price, useCurrency } from "../Currency";
import { Was } from "../Deal";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { Link } from "../Link";
import { LivePrice } from "./LivePrice";
import "./social.css";

const TEXT = {
  en: {
    duration: "How long?",
    durationHint: "Drag the handle. The price follows.",
    days: (n: number) => `${n} days`,
    weeks: (n: number) => (n === 1 ? "1 week" : `${n} weeks`),
    months: (n: number) => (n === 1 ? "1 month" : `${n} months`),
    pieces: (n: number) => `${n} pieces of content`,
    perDay: "How many pieces of content a day?",
    dailyOptions: { 1: { name: "1 piece of content a day", sub: (reels: number) => `Up to ${reels} Reels a week, the rest posts` }, 2: { name: "2 pieces of content a day", sub: () => "A Reel and a post, every day" } },
    upload: "Who posts?",
    uploadOptions: { studio: { name: "We post for you", sub: "Scheduled and published by us, through official access. Never your password." }, self: { name: "You post it yourself", sub: "Every piece arrives a day early, ready to upload. We never touch your account." } },
    profile: "New profile photo, bio and highlight covers",
    profileIncluded: (days: number) => `Included from ${days} days`,
    profileAdd: "Add for",
    priceLabel: `Launch price · first ${LAUNCH_CLIENTS} clients`,
    regular: `Regular price · from client ${LAUNCH_CLIENTS + 1}`,
    once: (n: number) => `Paid once for all ${n} days`,
    perDayPrice: "Works out per day",
    perDayInline: (price: string) => `works out to ${price} a day`,
    perPiece: "per piece",
    perPiecePrice: "Works out per piece",
    save: "You save",
    included: "What the price holds",
    includes: (plan: SocialPlan, counts: { total: number; reels: number; posts: number }) => [
      plan.daily === 2 ? `${counts.reels} Reels and ${counts.posts} posts, a Reel and a post every day` : `${counts.total} pieces: up to ${counts.reels} Reels, the rest posts or carousels of up to ${SOCIAL_TERMS.carouselSlides} slides`,
      "A weekly content calendar you approve before anything is made",
      "Captions, hashtags and a cover image for every piece, in your voice",
      "Each video cut for Instagram Reels and TikTok, readable without sound",
      plan.upload === "studio" ? "Scheduled and published by us, through official access, never your password" : "Delivered a day early, ready for you to upload",
      plan.profile ? `New profile photo, bio and highlight covers${socialProfilePaid(plan) ? " (add-on)" : " (included)"}` : "",
      `${SOCIAL_TERMS.revisions} revision per piece, and nothing goes out without your approval`,
      `First piece within ${SOCIAL_TERMS.startDays} working days of your materials arriving`,
      "A short report at the end of the period",
    ],
    notIncluded: "Replying to DMs is not part of this service.",
    dmLink: "An AI chatbot can do that",
    brief: "Continue to the brief with this plan",
    whatsapp: "Ask on WhatsApp",
    copy: "Copy link to this plan",
    copied: "Link copied.",
    open: "Set the length and see the price",
    waIntro: "Hello ADFA STONES, I am interested in social media handling:",
    none: "No social media handling",
    noneSub: "Add it any time later.",
    add: "Add social media handling",
    addSub: "Daily Reels and posts for Instagram and TikTok, 7 to 90 days.",
    estimate: "This plan",
    note: `The crossed-out figure is our regular price, which applies from client ${LAUNCH_CLIENTS + 1} onwards. Third-party costs, such as paid promotion inside the apps, are yours and never part of this price.`,
  },
  id: {
    duration: "Berapa lama?",
    durationHint: "Geser pegangannya. Harganya ikut bergerak.",
    days: (n: number) => `${n} hari`,
    weeks: (n: number) => `${n} minggu`,
    months: (n: number) => `${n} bulan`,
    pieces: (n: number) => `${n} konten`,
    perDay: "Mau berapa konten tiap hari?",
    dailyOptions: { 1: { name: "1 konten per hari", sub: (reels: number) => `Sampai ${reels} Reels seminggu, sisanya postingan` }, 2: { name: "2 konten per hari", sub: () => "Satu Reels dan satu postingan, tiap hari" } },
    upload: "Siapa yang upload?",
    uploadOptions: { studio: { name: "Kami yang upload", sub: "Dijadwalkan dan diunggah oleh kami lewat akses resmi. Tanpa password Anda." }, self: { name: "Upload sendiri", sub: "Setiap konten sampai sehari sebelumnya, siap diunggah. Akun Anda tidak kami sentuh." } },
    profile: "Foto profil, bio, dan cover highlight baru",
    profileIncluded: (days: number) => `Termasuk mulai ${days} hari`,
    profileAdd: "Tambah",
    priceLabel: `Harga launching · ${LAUNCH_CLIENTS} klien pertama`,
    regular: `Harga normal · mulai klien ke-${LAUNCH_CLIENTS + 1}`,
    once: (n: number) => `Sekali bayar untuk ${n} hari`,
    perDayPrice: "Setara per hari",
    perDayInline: (price: string) => `setara ${price} per hari`,
    perPiece: "per konten",
    perPiecePrice: "Setara per konten",
    save: "Hemat",
    included: "Yang sudah termasuk",
    includes: (plan: SocialPlan, counts: { total: number; reels: number; posts: number }) => [
      plan.daily === 2 ? `${counts.reels} Reels dan ${counts.posts} postingan, satu Reels dan satu postingan tiap hari` : `${counts.total} konten: sampai ${counts.reels} Reels, sisanya postingan atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide`,
      "Kalender konten mingguan yang Anda setujui sebelum dibuat",
      "Caption, hashtag, dan gambar cover untuk tiap konten, dengan gaya bicara brand Anda",
      "Setiap video dipotong untuk Instagram Reels dan TikTok, terbaca tanpa suara",
      plan.upload === "studio" ? "Dijadwalkan dan diunggah oleh kami lewat akses resmi, tanpa password Anda" : "Diserahkan sehari sebelumnya, siap Anda unggah",
      plan.profile ? `Foto profil, bio, dan cover highlight baru${socialProfilePaid(plan) ? " (tambahan)" : " (termasuk)"}` : "",
      `${SOCIAL_TERMS.revisions} revisi per konten, dan tidak ada yang tayang tanpa persetujuan Anda`,
      `Konten pertama dalam ${SOCIAL_TERMS.startDays} hari kerja setelah bahan Anda kami terima`,
      "Laporan singkat di akhir periode",
    ],
    notIncluded: "Membalas DM tidak termasuk layanan ini.",
    dmLink: "Chatbot AI bisa mengerjakannya",
    brief: "Lanjut ke brief dengan rencana ini",
    whatsapp: "Tanya di WhatsApp",
    copy: "Salin link rencana ini",
    copied: "Link tersalin.",
    open: "Atur durasinya dan lihat harganya",
    waIntro: "Halo ADFA STONES, saya tertarik social media handling:",
    none: "Tanpa social media handling",
    noneSub: "Bisa ditambahkan kapan saja nanti.",
    add: "Tambah social media handling",
    addSub: "Reels dan postingan harian untuk Instagram dan TikTok, 7 sampai 90 hari.",
    estimate: "Rencana ini",
    note: `Angka yang dicoret adalah harga normal kami, yang berlaku mulai klien ke-${LAUNCH_CLIENTS + 1}. Biaya pihak ketiga, seperti iklan berbayar di dalam aplikasinya, ditanggung Anda dan tidak pernah masuk harga ini.`,
  },
};

/** "30 days" read as a length people think in: a week, two weeks, a month, a quarter. */
function spoken(days: SocialDays, t: (typeof TEXT)["en"], lang: "en" | "id"): string {
  if (days < 30) return t.weeks(days / 7);
  if (days === 45) return lang === "id" ? "1,5 bulan" : "1.5 months";
  return t.months(days / 30);
}

/** Keeps "Rp" and its number on the same line. */
const unbroken = (price: string) => price.replace(/ /g, "\u00a0");

type Props = {
  /** Where the slider starts, for a link that carries a plan. */
  initial?: SocialPlan | null;
  /** Controlled by the package builder: the plan lives there. */
  value?: SocialPlan | null;
  onChange?: (plan: SocialPlan | null) => void;
  /** full: the service page, with price card and buttons. compact: a card on the home page. embedded: a step of the package builder. */
  variant?: "full" | "compact" | "embedded";
};

/**
 * The social media handling planner: a slider for the length, two switches and a price that
 * follows them. One component serves the service page, the home page and the package builder.
 */
export function SocialPlanner({ initial, value, onChange, variant = "full" }: Props) {
  const lang = useLang();
  const t = TEXT[lang];
  const p = pricingFor(lang);
  const currency = useCurrency();
  const controlled = value !== undefined;
  const [own, setOwn] = useState<SocialPlan>(() => normalizeSocial(initial) ?? DEFAULT_SOCIAL);
  // In the builder the plan can be off; here the slider always shows the last plan so the controls never go blank.
  const [last, setLast] = useState<SocialPlan>(() => normalizeSocial(value) ?? normalizeSocial(initial) ?? DEFAULT_SOCIAL);
  const plan = controlled ? (value ?? last) : own;
  const active = controlled ? Boolean(value) : true;
  const id = useId();

  const set = (patch: Partial<SocialPlan>, label: string) => {
    const next = normalizeSocial({ ...plan, ...patch }) ?? DEFAULT_SOCIAL;
    setLast(next);
    if (controlled) onChange?.(next);
    else setOwn(next);
    track("package_click", `social:${label}`);
  };

  const index = SOCIAL_DAYS.indexOf(plan.days);
  const price = socialPrice(plan);
  const money = price[currency];
  const cut = discountOf(money);
  const counts = socialCounts(plan);
  const perDay = Math.round(money.launch / plan.days);
  const perPiece = Math.round(money.launch / counts.total);
  const fill = (index / (SOCIAL_DAYS.length - 1)) * 100;

  const [copied, setCopied] = useState(false);
  const params = useMemo(() => selectionToParams({ bundle: null, services: [], video: "none", care: "payg", social: plan }).toString(), [plan]);
  const briefHref = localize(lang, `/build?${params}#brief`);
  const waText = `${t.waIntro}\n${socialTitle(plan, lang)}\n${formatMoney(money.launch, currency, lang)}`;
  const whatsapp = site.contact.whatsapp ? whatsappLink(lang, waText) : "";

  // On the service page the address bar follows the plan, so it can be shared; a shared link sets the slider on arrival.
  // The page itself stays static: the address is read in the browser, not on the server.
  const first = useRef(true);
  useEffect(() => {
    if (variant !== "full") return;
    if (first.current) {
      first.current = false;
      const fromLink = socialFromParams(new URLSearchParams(window.location.search));
      if (fromLink) {
        setOwn(fromLink);
        setLast(fromLink);
      }
      return;
    }
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params}${window.location.hash}`);
  }, [params, variant]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${localize(lang, `/services/social-media?${params}`)}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const controls = (
    <div className={`sp-controls${active ? "" : " is-off"}`} aria-disabled={!active}>
      <div className="sp-slider">
        <div className="sp-slider-head">
          <label htmlFor={`${id}-days`}>
            <b>{t.duration}</b>
            <small>{t.durationHint}</small>
          </label>
          <p className="sp-readout" aria-live="polite">
            <b key={plan.days} className="sp-days">
              {t.days(plan.days)}
            </b>
            <small>
              {spoken(plan.days, t, lang)} · {t.pieces(counts.total)}
            </small>
          </p>
        </div>
        <div className="sp-track" style={{ "--fill": `${fill}%` } as React.CSSProperties}>
          <input
            id={`${id}-days`}
            type="range"
            min={0}
            max={SOCIAL_DAYS.length - 1}
            step={1}
            value={index}
            disabled={!active}
            aria-valuetext={t.days(plan.days)}
            onChange={(event) => set({ days: SOCIAL_DAYS[Number(event.target.value)] }, `days:${SOCIAL_DAYS[Number(event.target.value)]}`)}
          />
        </div>
        <ol className="sp-ticks" aria-hidden="true">
          {SOCIAL_DAYS.map((days, i) => (
            <li key={days} className={i === index ? "is-on" : i < index ? "is-past" : ""} style={{ "--x": `${(i / (SOCIAL_DAYS.length - 1)) * 100}%` } as React.CSSProperties}>
              <button type="button" tabIndex={-1} disabled={!active} onClick={() => set({ days }, `days:${days}`)}>
                <i />
                <span>{days}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="sp-row">
        <fieldset className="sp-seg" disabled={!active}>
          <legend>{t.perDay}</legend>
          <div className="sp-seg-options">
            {([1, 2] as SocialDaily[]).map((daily) => {
              const on = plan.daily === daily;
              const each = SOCIAL[daily][plan.days][currency].launch / (plan.days * daily);
              return (
                <label key={daily} className={`sp-opt${on ? " is-on" : ""}`}>
                  <input type="radio" name={`${id}-daily`} value={daily} checked={on} onChange={() => set({ daily }, `daily:${daily}`)} />
                  <span className="sp-opt-name">{t.dailyOptions[daily].name}</span>
                  <span className="sp-opt-sub">{t.dailyOptions[daily].sub(SOCIAL_TERMS.reelsPerWeek)}</span>
                  <span className="sp-opt-price">
                    ≈&nbsp;{unbroken(formatMoney(Math.round(each), currency, lang))} {t.perPiece}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="sp-seg" disabled={!active}>
          <legend>{t.upload}</legend>
          <div className="sp-seg-options">
            {(["studio", "self"] as SocialUpload[]).map((upload) => {
              const on = plan.upload === upload;
              return (
                <label key={upload} className={`sp-opt${on ? " is-on" : ""}`}>
                  <input type="radio" name={`${id}-upload`} value={upload} checked={on} onChange={() => set({ upload }, `upload:${upload}`)} />
                  <span className="sp-opt-name">
                    <Icon name={upload === "studio" ? "send" : "upload"} />
                    {t.uploadOptions[upload].name}
                  </span>
                  <span className="sp-opt-sub">{t.uploadOptions[upload].sub}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <label className={`sp-switch${plan.profile ? " is-on" : ""}${plan.days >= SOCIAL_TERMS.profileFreeFrom ? " is-locked" : ""}`}>
        <input type="checkbox" checked={plan.profile} disabled={!active || plan.days >= SOCIAL_TERMS.profileFreeFrom} onChange={(event) => set({ profile: event.target.checked }, `profile:${event.target.checked ? "on" : "off"}`)} />
        <span className="sp-switch-knob" aria-hidden="true" />
        <span className="sp-switch-text">
          <b>{t.profile}</b>
          <small>
            {plan.days >= SOCIAL_TERMS.profileFreeFrom ? (
              <>
                <Icon name="check" /> {t.profileIncluded(SOCIAL_TERMS.profileFreeFrom)}
              </>
            ) : (
              <>
                {t.profileAdd} <Price of={launchOf(SOCIAL_TERMS.profile)} /> · {t.profileIncluded(SOCIAL_TERMS.profileFreeFrom).toLowerCase()}
              </>
            )}
          </small>
        </span>
      </label>
    </div>
  );

  const priceCard = (
    <div className="sp-price" aria-live="polite">
      <p className="sp-price-was">
        <small>{t.regular}</small>
        <Was key={`${money.regular}-${currency}`} amount={regularOf(price)} lang={lang} label={p.regularFrom} live />
        {cut ? <span className="cut-tag">−{cut.percent}%</span> : null}
      </p>
      <p className="sp-price-now">
        <small>{t.priceLabel}</small>
        <strong>
          <LivePrice value={money.launch} currency={currency} lang={lang} />
        </strong>
        <span>{t.once(plan.days)}</span>
      </p>
      <dl className="sp-price-per">
        <div>
          <dt>{t.perDayPrice}</dt>
          <dd>{formatMoney(perDay, currency, lang)}</dd>
        </div>
        <div>
          <dt>{t.perPiecePrice}</dt>
          <dd>{formatMoney(perPiece, currency, lang)}</dd>
        </div>
        {cut ? (
          <div className="sp-price-save">
            <dt>{t.save}</dt>
            <dd>{formatMoney(cut.saved, currency, lang)}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );

  if (variant === "embedded") {
    return (
      <div className="sp sp-embedded">
        {controls}
        {active ? (
          <p className="sp-inline">
            <span>{t.estimate}</span>
            <b>
              <Was key={`${money.regular}-${currency}`} amount={regularOf(price)} lang={lang} live /> <LivePrice value={money.launch} currency={currency} lang={lang} />
            </b>
            <small>
              {t.once(plan.days)} · {t.perDayInline(unbroken(formatMoney(perDay, currency, lang)))}
            </small>
          </p>
        ) : null}
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className="sp sp-compact">
        {controls}
        <div className="sp-compact-foot">
          <p className="sp-inline">
            <span>{t.priceLabel}</span>
            <b>
              <Was key={`${money.regular}-${currency}`} amount={regularOf(price)} lang={lang} live /> <LivePrice value={money.launch} currency={currency} lang={lang} />
            </b>
            <small>
              {t.once(plan.days)} · {t.perDayInline(unbroken(formatMoney(perDay, currency, lang)))}
            </small>
          </p>
          <Link className="btn btn-primary" href={localize(lang, `/services/social-media?${params}#planner`)} onClick={() => track("cta", "social:open")}>
            {t.open}
            <Icon name="arrow" className="ic-move" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sp sp-full" id="planner">
      <div className="sp-grid">
        <div className="sp-main">
          <CurrencySwitch note={false} className="sp-currency" />
          {controls}
        </div>
        <aside className="sp-side">
          {priceCard}
          <div className="sp-includes">
            <p className="label">{t.included}</p>
            <ul className="checks">
              {t.includes(plan, counts)
                .filter(Boolean)
                .map((item) => (
                  <li key={item}>
                    <Icon name="check" />
                    <span>{item}</span>
                  </li>
                ))}
            </ul>
            <p className="sp-dm">
              {t.notIncluded}{" "}
              <Link href={localize(lang, "/services/ai-chatbots")}>
                {t.dmLink}
                <Icon name="arrow" />
              </Link>
            </p>
          </div>
          <div className="sp-actions">
            <Link className="btn btn-primary btn-block" href={briefHref} onClick={() => track("cta", "social:brief")}>
              {t.brief}
              <Icon name="arrow" className="ic-move" />
            </Link>
            {whatsapp ? (
              <a className="btn btn-block" href={whatsapp} target="_blank" rel="noopener" onClick={() => track("cta", "whatsapp")}>
                <Icon name="whatsapp" />
                <span>{t.whatsapp}</span>
              </a>
            ) : null}
            <button type="button" className="text-link sp-copy" onClick={() => void copyLink()}>
              <Icon name="copy" />
              {copied ? t.copied : t.copy}
            </button>
          </div>
        </aside>
      </div>
      <p className="pack-note sp-note">{t.note}</p>
    </div>
  );
}
