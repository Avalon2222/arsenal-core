/**
 * Every published price of the studio, in one place. The package cards, the package
 * builder, the brief, the dashboard, the assistant and the search all read from here,
 * so a price is changed once and shows up everywhere.
 *
 * Launch pricing: the first LAUNCH_CLIENTS clients pay the `launch` figure; `regular`
 * is the price list that applies after that, and the one shown crossed out.
 *
 * Every price exists twice: in rupiah for clients in Indonesia and in US dollars for clients
 * abroad. The dollar prices are a list of their own, not a conversion, so they stay put when
 * the exchange rate moves. The site shows one currency at a time.
 */
import type { Lang } from "../lib/i18n.ts";

export const CURRENCIES = ["USD", "IDR"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** One figure in both currencies. */
export type Amount = Record<Currency, number>;
/** A regular and a launch price, in one currency. */
export type Money = { regular: number; launch: number };
/** The same price in both currencies. */
export type Price = Record<Currency, Money>;

export const isCurrency = (value: unknown): value is Currency => typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);

/** What a page shows until the visitor picks: English opens in dollars, Indonesian in rupiah. */
export function currencyOf(lang: Lang): Currency {
  return lang === "id" ? "IDR" : "USD";
}

const price = (idrRegular: number, idrLaunch: number, usdRegular: number, usdLaunch: number): Price => ({
  IDR: { regular: idrRegular, launch: idrLaunch },
  USD: { regular: usdRegular, launch: usdLaunch },
});

export const launchOf = (value: Price): Amount => ({ IDR: value.IDR.launch, USD: value.USD.launch });
export const regularOf = (value: Price): Amount => ({ IDR: value.IDR.regular, USD: value.USD.regular });
/** A price without a discount. */
export const flat = (amount: Amount): Price => price(amount.IDR, amount.IDR, amount.USD, amount.USD);
export const NOTHING: Amount = { IDR: 0, USD: 0 };

/** The number of clients the launch prices are held for. */
export const LAUNCH_CLIENTS = 10;

export const SINGLE_IDS = ["websites", "data-dashboards", "ai-chatbots", "automation"] as const;
export type SingleId = (typeof SINGLE_IDS)[number];

/**
 * One service on its own: a "start from" price for the base scope described on its page.
 * A package always costs less than any other way of buying the same services (a smaller
 * package plus singles included); tests/pricing.test.ts checks every combination in both currencies.
 */
export const SINGLE: Record<SingleId, Price> = {
  websites: price(3_500_000, 699_999, 249, 55),
  "data-dashboards": price(1_900_000, 499_999, 139, 39),
  "ai-chatbots": price(7_900_000, 2_499_999, 569, 149),
  automation: price(8_900_000, 2_499_999, 649, 179),
};

export const BUNDLE_IDS = ["foundation", "pillar", "keystone"] as const;
export type BundleId = (typeof BUNDLE_IDS)[number];

export type Bundle = { id: BundleId; services: SingleId[]; price: Price; featured?: boolean };

/** The three packages. Each one holds the base scope of the services it lists. */
export const BUNDLES: Bundle[] = [
  { id: "foundation", services: ["websites", "data-dashboards"], price: price(4_700_000, 999_999, 349, 79) },
  { id: "pillar", services: ["websites", "data-dashboards", "ai-chatbots"], price: price(11_900_000, 2_999_999, 849, 219), featured: true },
  { id: "keystone", services: ["websites", "data-dashboards", "ai-chatbots", "automation"], price: price(19_900_000, 4_999_999, 1_399, 349) },
];

export function getBundle(id: string): Bundle | undefined {
  return BUNDLES.find((bundle) => bundle.id === id);
}

export const VIDEO_IDS = ["none", "one", "monthly"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

/** The longest video the price covers. The price already holds the AI cost of making it; a premium AI model is an upgrade. */
export const VIDEO_SECONDS = 30;

/** The video prices of AI Content: one at a time, or three every month. Its feed posts are priced in POSTS. */
export const VIDEO = {
  one: { price: price(500_000, 299_999, 39, 25) },
  monthly: { price: price(1_250_000, 799_999, 99, 59), videos: 3 },
};

/** How many feed posts are sold at once. */
export const POST_COUNTS = [1, 5, 10] as const;
export type PostCount = (typeof POST_COUNTS)[number];

/**
 * The feed posts of AI Content, paid once. One post is a single image or a carousel of up to
 * SOCIAL_TERMS.carouselSlides slides, with its caption and one revision round. The price per post
 * falls as the number grows; tests/pricing.test.ts holds the list to that in both currencies.
 */
export const POSTS: Record<PostCount, Price> = {
  1: price(250_000, 149_999, 19, 12),
  5: price(1_000_000, 599_999, 79, 49),
  10: price(1_700_000, 999_999, 129, 79),
};

export const CARE_IDS = ["payg", "monthly", "yearly"] as const;
export type CareId = (typeof CARE_IDS)[number];

/** After launch. Nothing is charged automatically: the client picks one of these, and the first month is free for everyone. */
export const CARE = {
  /** No subscription. Changes are paid for one at a time, from this amount. */
  payg: { perChange: { IDR: 149_999, USD: 12 } },
  monthly: { price: { IDR: 299_999, USD: 25 }, freeMonths: 1 },
  yearly: { price: { IDR: 2_499_999, USD: 209 } },
};

/** Revisions: this many rounds are included in every project; more are paid per round. */
export const REVISIONS = { included: 2, extra: { IDR: 149_999, USD: 12 } };

/** Days after launch during which errors in the work are fixed for free, in every package. */
export const FIX_DAYS = 60;

/* ---------- social media handling ---------- */

/** The lengths the duration slider stops at, in days: one week to three months. */
export const SOCIAL_DAYS = [7, 14, 21, 30, 45, 60, 90] as const;
export type SocialDays = (typeof SOCIAL_DAYS)[number];
/** How many pieces of content go out each day: one, or a Reel and a post. */
export const SOCIAL_DAILY = [1, 2] as const;
export type SocialDaily = (typeof SOCIAL_DAILY)[number];
/** Who presses publish: the studio, through official access to the accounts, or the client from the files we deliver. */
export const SOCIAL_UPLOAD = ["studio", "self"] as const;
export type SocialUpload = (typeof SOCIAL_UPLOAD)[number];

/**
 * Social media handling: daily content for Instagram and TikTok for a chosen number of days, paid
 * once per period. The price per day falls as the period grows, and two pieces a day cost less per
 * piece than one; tests/pricing.test.ts holds both lists to that in both currencies.
 */
export const SOCIAL = {
  /** One piece of content a day. */
  1: {
    7: price(3_300_000, 1_999_999, 249, 149),
    14: price(6_300_000, 3_799_999, 469, 279),
    21: price(9_100_000, 5_499_999, 669, 399),
    30: price(11_700_000, 6_999_999, 829, 499),
    45: price(16_600_000, 9_999_999, 1_179, 709),
    60: price(20_800_000, 12_499_999, 1_479, 889),
    90: price(29_900_000, 17_999_999, 2_129, 1_279),
  },
  /** A Reel and a post every day. */
  2: {
    7: price(5_800_000, 3_499_999, 429, 259),
    14: price(10_800_000, 6_499_999, 799, 479),
    21: price(15_400_000, 9_299_999, 1_129, 679),
    30: price(19_900_000, 11_999_999, 1_449, 869),
    45: price(28_200_000, 16_999_999, 2_049, 1_229),
    60: price(35_700_000, 21_499_999, 2_579, 1_549),
    90: price(51_500_000, 30_999_999, 3_699, 2_229),
  },
} satisfies Record<SocialDaily, Record<SocialDays, Price>>;

/** The rest of the service: what the price holds, whatever the length. */
export const SOCIAL_TERMS = {
  /** In the one-a-day plan this many of each week's pieces can be Reels; the rest are posts. Two a day is a Reel and a post every day. */
  reelsPerWeek: 3,
  /** A post can be a carousel of up to this many slides. */
  carouselSlides: 5,
  /** A new profile photo and bio come free from this many days; below it they are a paid add-on. */
  profileFreeFrom: 30 as SocialDays,
  profile: price(500_000, 299_999, 39, 25),
  /** The first piece goes out within this many working days of the brief and the materials arriving. */
  startDays: 3,
  /** Every piece is approved by the client before it goes out, and can be changed this many times. */
  revisions: 1,
};

/** What a client chose on the duration slider and the switches around it. */
export type SocialPlan = { days: SocialDays; daily: SocialDaily; upload: SocialUpload; /** A new profile photo and bio. Always true from SOCIAL_TERMS.profileFreeFrom days. */ profile: boolean };

export const DEFAULT_SOCIAL: SocialPlan = { days: 30, daily: 1, upload: "studio", profile: true };

const isSocialDays = (value: unknown): value is SocialDays => typeof value === "number" && (SOCIAL_DAYS as readonly number[]).includes(value);
const isSocialDaily = (value: unknown): value is SocialDaily => typeof value === "number" && (SOCIAL_DAILY as readonly number[]).includes(value);
const isSocialUpload = (value: unknown): value is SocialUpload => typeof value === "string" && (SOCIAL_UPLOAD as readonly string[]).includes(value);

/** Cleans a plan sent by a browser or read from a link, or null when it is not one. */
export function normalizeSocial(input: unknown): SocialPlan | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Partial<Record<keyof SocialPlan, unknown>>;
  const days = isSocialDays(raw.days) ? raw.days : null;
  if (!days) return null;
  const daily = isSocialDaily(raw.daily) ? raw.daily : 1;
  return { days, daily, upload: isSocialUpload(raw.upload) ? raw.upload : "studio", profile: days >= SOCIAL_TERMS.profileFreeFrom ? true : Boolean(raw.profile) };
}

/** Whether the profile photo and bio are paid for separately in this plan. */
export const socialProfilePaid = (plan: SocialPlan): boolean => plan.profile && plan.days < SOCIAL_TERMS.profileFreeFrom;

/** The price of a plan: the period, plus the profile add-on when it is paid for. */
export function socialPrice(plan: SocialPlan): Price {
  const base = SOCIAL[plan.daily][plan.days];
  if (!socialProfilePaid(plan)) return base;
  const add = SOCIAL_TERMS.profile;
  return price(base.IDR.regular + add.IDR.regular, base.IDR.launch + add.IDR.launch, base.USD.regular + add.USD.regular, base.USD.launch + add.USD.launch);
}

/** How many pieces a plan delivers, and how many of them can be Reels. */
export function socialCounts(plan: SocialPlan): { total: number; reels: number; posts: number } {
  const total = plan.days * plan.daily;
  const reels = plan.daily === 2 ? plan.days : Math.min(plan.days, Math.round((plan.days / 7) * SOCIAL_TERMS.reelsPerWeek));
  return { total, reels, posts: total - reels };
}

/** "30x1" ↔ a plan, for links and the address bar. */
export function socialToParam(plan: SocialPlan): string {
  return `${plan.days}x${plan.daily}`;
}

export function socialFromParams(params: URLSearchParams): SocialPlan | null {
  const match = /^(\d+)x([12])$/.exec(params.get("social") || "");
  if (!match) return null;
  return normalizeSocial({ days: Number(match[1]), daily: Number(match[2]), upload: params.get("upload") === "self" ? "self" : "studio", profile: params.get("profile") === "1" });
}

/* ---------- money ---------- */

const digits = (value: number, lang: Lang, fraction = 0) => new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: fraction }).format(value);

/** 999999 IDR → "Rp 999.999" (id) or "IDR 999,999" (en); 1399 USD → "US$1.399" (id) or "$1,399" (en). */
export function formatMoney(value: number, currency: Currency, lang: Lang): string {
  const figure = digits(Math.round(value), lang);
  if (currency === "USD") return lang === "id" ? `US$${figure}` : `$${figure}`;
  return lang === "id" ? `Rp ${figure}` : `IDR ${figure}`;
}

/** 1200000 IDR → "Rp 1,2 jt" / "IDR 1.2M", for tight spots such as a phone's summary bar. Dollars are short already. */
export function formatMoneyShort(value: number, currency: Currency, lang: Lang): string {
  if (currency === "IDR" && value >= 1_000_000) {
    const millions = digits(Math.round(value / 100_000) / 10, lang, 1);
    return lang === "id" ? `Rp ${millions} jt` : `IDR ${millions}M`;
  }
  return formatMoney(value, currency, lang);
}

/**
 * Sentences that hold a price write it as {perChange} or {extraRound}, because the same sentence is
 * read in either currency. Every place that prints such a sentence passes it through here.
 */
export function fillAmounts(text: string, currency: Currency, lang: Lang): string {
  return text.replaceAll("{perChange}", formatMoney(CARE.payg.perChange[currency], currency, lang)).replaceAll("{extraRound}", formatMoney(REVISIONS.extra[currency], currency, lang));
}

/* ---------- a client's selection ---------- */

export type Selection = {
  bundle: BundleId | null;
  /** Single services added on their own, never ones the bundle already holds. */
  services: SingleId[];
  video: VideoId;
  care: CareId;
  /** Social media handling for a period, or none. Left out by browsers from before it existed. */
  social?: SocialPlan | null;
  /** Feed posts of AI Content, next to or without a video. Left out by browsers from before they had a price. */
  posts?: PostCount | null;
};

export const EMPTY_SELECTION: Selection = { bundle: null, services: [], video: "none", care: "payg", social: null, posts: null };

const isSingle = (value: unknown): value is SingleId => typeof value === "string" && (SINGLE_IDS as readonly string[]).includes(value);
const isBundle = (value: unknown): value is BundleId => typeof value === "string" && (BUNDLE_IDS as readonly string[]).includes(value);
const isVideo = (value: unknown): value is VideoId => typeof value === "string" && (VIDEO_IDS as readonly string[]).includes(value);
const isPostCount = (value: unknown): value is PostCount => typeof value === "number" && (POST_COUNTS as readonly number[]).includes(value);
const isCare = (value: unknown): value is CareId => typeof value === "string" && (CARE_IDS as readonly string[]).includes(value);

/** Drops anything unknown and anything a chosen bundle already includes. Keeps the service order of SINGLE_IDS. */
export function normalizeSelection(input: Partial<Selection> | null | undefined): Selection {
  const bundle = isBundle(input?.bundle) ? input!.bundle : null;
  const inBundle = new Set(bundle ? getBundle(bundle)!.services : []);
  const wanted = new Set((Array.isArray(input?.services) ? input!.services : []).filter(isSingle));
  return {
    bundle,
    services: SINGLE_IDS.filter((id) => wanted.has(id) && !inBundle.has(id)),
    video: isVideo(input?.video) ? input!.video : "none",
    care: isCare(input?.care) ? input!.care : "payg",
    social: normalizeSocial(input?.social),
    posts: isPostCount(input?.posts) ? input!.posts : null,
  };
}

/** Reads a selection sent by a browser, or null when there is none worth keeping. */
export function readSelection(value: unknown): Selection | null {
  if (!value || typeof value !== "object") return null;
  const selection = cheapestFor(normalizeSelection(value as Partial<Selection>));
  return isEmptySelection(selection) ? null : selection;
}

export function isEmptySelection(selection: Selection): boolean {
  return !selection.bundle && selection.services.length === 0 && selection.video === "none" && selection.care === "payg" && !selection.social && !selection.posts;
}

/** Everything the selection covers, bundle services first. */
export function selectedServices(selection: Selection): SingleId[] {
  const inBundle = selection.bundle ? getBundle(selection.bundle)!.services : [];
  return SINGLE_IDS.filter((id) => inBundle.includes(id) || selection.services.includes(id));
}

/** What the one-off part of a selection costs at launch prices. */
export function onceLaunch(selection: Selection, currency: Currency): number {
  const bundle = selection.bundle ? getBundle(selection.bundle)!.price[currency].launch : 0;
  return bundle + selection.services.reduce((total, id) => total + SINGLE[id][currency].launch, 0);
}

/**
 * The cheapest way to buy exactly the services of a selection: the package that saves most, with
 * the rest as single services. Where two ways cost the same, the larger package wins, so a choice
 * that equals a package is called by its name. Videos, posts and care stay as chosen. The builder and the
 * brief both run a selection through this, so nobody is quoted more than the price list allows.
 * The answer is the same in both currencies; tests/pricing.test.ts holds the price list to that.
 */
export function cheapestFor(input: Selection): Selection {
  const selection = normalizeSelection(input);
  const wanted = selectedServices(selection);
  let best: Selection = { ...selection, bundle: null, services: wanted };
  for (const bundle of BUNDLES) {
    if (!bundle.services.every((id) => wanted.includes(id))) continue;
    const candidate = normalizeSelection({ ...selection, bundle: bundle.id, services: wanted });
    if (CURRENCIES.every((currency) => onceLaunch(candidate, currency) <= onceLaunch(best, currency))) best = candidate;
  }
  return best;
}

export type Offer = {
  bundle: BundleId;
  selection: Selection;
  /** The services the package brings on top of what was chosen. */
  adds: SingleId[];
  /** What the package costs more than the current choice. Zero or less when it is cheaper. */
  extra: number;
  /** What the added services would cost on their own. */
  worth: number;
};

/**
 * A package worth pointing out: one that holds everything chosen plus more, for less than the
 * extra services cost alone. Only offered while the step up is no bigger than the current total,
 * so a small order is never pushed towards the largest package.
 */
export function betterOffer(input: Selection, currency: Currency): Offer | null {
  const selection = cheapestFor(input);
  const wanted = selectedServices(selection);
  if (!wanted.length) return null;
  const now = onceLaunch(selection, currency);
  let best: Offer | null = null;
  for (const bundle of BUNDLES) {
    const adds = bundle.services.filter((id) => !wanted.includes(id));
    if (!adds.length) continue;
    const candidate = normalizeSelection({ ...selection, bundle: bundle.id, services: wanted });
    const extra = onceLaunch(candidate, currency) - now;
    const worth = adds.reduce((total, id) => total + SINGLE[id][currency].launch, 0);
    if (extra >= worth || extra > now) continue;
    if (!best || extra < best.extra) best = { bundle: bundle.id, selection: candidate, adds, extra, worth };
  }
  return best;
}

/** Writes a selection into a query string, so a package card can link to the builder with it filled in. */
export function selectionToParams(selection: Selection): URLSearchParams {
  const params = new URLSearchParams();
  if (selection.bundle) params.set("bundle", selection.bundle);
  if (selection.services.length) params.set("services", selection.services.join(","));
  if (selection.video !== "none") params.set("video", selection.video);
  if (selection.posts) params.set("posts", String(selection.posts));
  if (selection.care !== "payg") params.set("care", selection.care);
  if (selection.social) {
    params.set("social", socialToParam(selection.social));
    if (selection.social.upload === "self") params.set("upload", "self");
    if (socialProfilePaid(selection.social)) params.set("profile", "1");
  }
  return params;
}

export function selectionFromParams(params: URLSearchParams): Selection {
  return cheapestFor({
    bundle: params.get("bundle") as BundleId | null,
    services: (params.get("services") || "").split(",").filter(Boolean) as SingleId[],
    video: (params.get("video") || "none") as VideoId,
    care: (params.get("care") || "payg") as CareId,
    social: socialFromParams(params),
    posts: Number(params.get("posts")) as PostCount,
  } as Selection);
}

/* ---------- what the launch price saves ---------- */

/** The yearly plan next to a year of monthly care, the figure it is compared with. */
export const CARE_YEAR: Price = price(CARE.monthly.price.IDR * 12, CARE.yearly.price.IDR, CARE.monthly.price.USD * 12, CARE.yearly.price.USD);

export type Discount = { percent: number; saved: number };

/** The saving on one price, or null when there is none. The percentage is rounded down, so it never promises more than it gives. */
export function discountOf({ regular, launch }: Money): Discount | null {
  if (!(regular > launch) || launch < 0) return null;
  return { percent: Math.floor(((regular - launch) / regular) * 100), saved: regular - launch };
}

/** What a package saves against its services bought one by one, at launch prices. */
export function bundleSaving(bundle: Bundle, currency: Currency): number {
  return bundle.services.reduce((total, id) => total + SINGLE[id][currency].launch, 0) - bundle.price[currency].launch;
}

/** The largest percentage in a list of prices, for "save up to". */
export function topPercent(prices: Money[]): number {
  return Math.max(0, ...prices.map((price) => discountOf(price)?.percent ?? 0));
}

/* ---------- the price of a selection ---------- */

export type QuoteLine = {
  /** "bundle:pillar", "service:automation", "video:one", "posts:5", "care:yearly", "social:30x1", "social:profile" */
  id: string;
  kind: "bundle" | "service" | "video" | "posts" | "care" | "social";
  period: "once" | "month" | "year";
  regular: number;
  launch: number;
};

export type Quote = {
  currency: Currency;
  lines: QuoteLine[];
  /** Paid once, at launch prices and at regular prices. */
  once: number;
  onceRegular: number;
  /** Recurring amounts, when the selection has them. */
  monthly: number;
  yearly: number;
  /** What the launch prices save on the one-off part. */
  saved: number;
};

export function quote(input: Selection, currency: Currency): Quote {
  const selection = normalizeSelection(input);
  const lines: QuoteLine[] = [];
  if (selection.bundle) {
    const bundle = getBundle(selection.bundle)!;
    lines.push({ id: `bundle:${bundle.id}`, kind: "bundle", period: "once", ...bundle.price[currency] });
  }
  for (const id of selection.services) lines.push({ id: `service:${id}`, kind: "service", period: "once", ...SINGLE[id][currency] });
  if (selection.video === "one") lines.push({ id: "video:one", kind: "video", period: "once", ...VIDEO.one.price[currency] });
  if (selection.video === "monthly") lines.push({ id: "video:monthly", kind: "video", period: "month", ...VIDEO.monthly.price[currency] });
  if (selection.posts) lines.push({ id: `posts:${selection.posts}`, kind: "posts", period: "once", ...POSTS[selection.posts][currency] });
  if (selection.social) {
    lines.push({ id: `social:${socialToParam(selection.social)}`, kind: "social", period: "once", ...SOCIAL[selection.social.daily][selection.social.days][currency] });
    if (socialProfilePaid(selection.social)) lines.push({ id: "social:profile", kind: "social", period: "once", ...SOCIAL_TERMS.profile[currency] });
  }
  if (selection.care === "monthly") lines.push({ id: "care:monthly", kind: "care", period: "month", regular: CARE.monthly.price[currency], launch: CARE.monthly.price[currency] });
  if (selection.care === "yearly") lines.push({ id: "care:yearly", kind: "care", period: "year", regular: CARE.yearly.price[currency], launch: CARE.yearly.price[currency] });
  const sum = (period: QuoteLine["period"], key: "launch" | "regular") => lines.filter((line) => line.period === period).reduce((total, line) => total + line[key], 0);
  const once = sum("once", "launch");
  const onceRegular = sum("once", "regular");
  return { currency, lines, once, onceRegular, monthly: sum("month", "launch"), yearly: sum("year", "launch"), saved: onceRegular - once };
}

/** Reads a stored quote back from JSON, or null when it is not one. Quotes from before the dollar prices carry no currency: they are in rupiah. */
export function readQuote(value: unknown): Quote | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Quote>;
  if (!Array.isArray(raw.lines) || typeof raw.once !== "number") return null;
  return { currency: isCurrency(raw.currency) ? raw.currency : "IDR", lines: raw.lines as QuoteLine[], once: raw.once, onceRegular: Number(raw.onceRegular) || 0, monthly: Number(raw.monthly) || 0, yearly: Number(raw.yearly) || 0, saved: Number(raw.saved) || 0 };
}

/* ---------- words ---------- */

type PricingText = {
  from: string;
  regular: string;
  /** The regular price with the moment it starts to apply, for the spots with room for it. */
  regularFrom: string;
  launch: string;
  launchNote: string;
  /** Stands before an amount: "You save IDR 3,700,001". */
  save: string;
  /** The word above the percentage on the seal. */
  sealWord: string;
  /** On the package or plan we suggest. It is our advice, not a count of what others bought. */
  recommended: string;
  paidMonthly: string;
  paidOnce: string;
  ticket: { upTo: string; title: string; text: string; perk: string };
  /** On a package card: what it saves against buying its services one by one. */
  vsSingles: string;
  /** The first words of a WhatsApp message sent from a package card. */
  askPack: (name: string, price: string) => string;
  perMonth: string;
  perYear: string;
  once: string;
  free: string;
  firstMonthFree: string;
  perChange: string;
  bundles: Record<BundleId, { name: string; tagline: string; bestFor: string }>;
  bundleIncludes: string[];
  videoAddOn: string;
  single: Record<SingleId, string>;
  video: Record<Exclude<VideoId, "none">, { name: string; meta: string }>;
  videoNone: string;
  posts: (n: number) => { name: string; meta: string };
  /** Social media handling, in the few words the summaries and the assistant need. */
  social: { name: string; short: string; none: string; days: (n: number) => string; daily: Record<SocialDaily, string>; dailyShort: Record<SocialDaily, string>; upload: Record<SocialUpload, string>; profile: string; profileIncluded: string; perDay: string; perPiece: string };
  care: Record<CareId, { name: string; meta: string }>;
  revisions: string;
  /** Holds {extraRound}. */
  extraRevision: string;
  fixes: string;
  thirdParty: string;
  thirdPartyYearly: string;
  currency: { label: string; names: Record<Currency, string>; note: string };
  summary: { pack: string; services: string; video: string; social: string; care: string; estimate: string; onceTotal: string; perMonthTotal: string; perYearTotal: string; saving: string; custom: string; none: string };
};

const en: PricingText = {
  from: "Start from",
  regular: "Regular price",
  regularFrom: `Regular price · from client ${LAUNCH_CLIENTS + 1}`,
  launch: `Launch price · first ${LAUNCH_CLIENTS} clients`,
  launchNote: `The crossed-out figure is our regular price, the one that applies from client ${LAUNCH_CLIENTS + 1} onwards. The launch price is held for our first ${LAUNCH_CLIENTS} clients.`,
  save: "You save",
  sealWord: "Save",
  recommended: "We recommend",
  paidMonthly: "Paid monthly for a year",
  paidOnce: "Paid once a year",
  ticket: { upTo: "Save up to", title: `Launch prices for our first ${LAUNCH_CLIENTS} clients`, text: `From client ${LAUNCH_CLIENTS + 1} onwards, the crossed-out price is the price.`, perk: "First month of care free" },
  vsSingles: "less than the same services bought one by one",
  askPack: (name, price) => `Hello ADFA STONES, I am interested in the ${name} package (${price}) on adfastones.com. My business:`,
  perMonth: "per month",
  perYear: "per year",
  once: "one-time",
  free: "Free",
  firstMonthFree: "First month free, then you choose. Nothing is charged automatically.",
  perChange: "per change",
  bundles: {
    foundation: { name: "Foundation", tagline: "A website plus data analytics & dashboard.", bestFor: "The ground every business stands on: a home online and your numbers on one screen." },
    pillar: { name: "Pillar", tagline: "Foundation plus an AI chatbot.", bestFor: "Everything in Foundation, plus an assistant that answers your customers while you sleep." },
    keystone: { name: "Keystone", tagline: "Everything, website to workflow optimization.", bestFor: "The stone that locks it all together: Pillar plus the routine work done by itself." },
  },
  bundleIncludes: [`${REVISIONS.included} revision rounds, guaranteed`, `${FIX_DAYS} days of free fixes after launch`, "First month of care free", "AI Content as an optional add-on"],
  videoAddOn: "Add AI Content to any package",
  single: { websites: "Website", "data-dashboards": "Data analytics & dashboard", "ai-chatbots": "AI chatbot", automation: "Workflow optimization" },
  video: { one: { name: "One AI video", meta: `Up to ${VIDEO_SECONDS} seconds, 3–5 working days` }, monthly: { name: `${VIDEO.monthly.videos} AI videos a month`, meta: `Up to ${VIDEO_SECONDS} seconds each, about one every ten days` } },
  videoNone: "Not included",
  posts: (n) => ({ name: n === 1 ? "One AI post" : `${n} AI posts`, meta: `A single image or up to ${SOCIAL_TERMS.carouselSlides} slides${n === 1 ? "" : " each"}` }),
  social: {
    name: "Social media handling",
    short: "Social media",
    none: "No social media handling",
    days: (n) => `${n} days`,
    daily: { 1: "1 piece of content a day", 2: "A Reel and a post every day" },
    dailyShort: { 1: "1 piece of content a day", 2: "2 pieces of content a day" },
    upload: { studio: "We post for you", self: "You post it yourself" },
    profile: "New profile photo and bio",
    profileIncluded: "Profile photo and bio included",
    perDay: "per day",
    perPiece: "per piece of content",
  },
  care: {
    payg: { name: "Pay as you go", meta: "No subscription" },
    monthly: { name: "Monthly care", meta: "Cancel any time" },
    yearly: { name: "Done for a year", meta: "One payment, domain and hosting included" },
  },
  revisions: `${REVISIONS.included} revision rounds included, guaranteed`,
  extraRevision: "Extra revision round: {extraRound}",
  fixes: `Errors in our work fixed free for ${FIX_DAYS} days after launch`,
  thirdParty: "Domain, hosting, WhatsApp and the AI usage of chatbots and automations are paid by you at cost, with no markup. AI video and post prices already include the AI cost.",
  thirdPartyYearly: "In the yearly plan, a standard domain and hosting are included. WhatsApp fees stay separate because they depend on how busy your chat is.",
  currency: { label: "Currency", names: { USD: "US dollars", IDR: "Indonesian rupiah" }, note: "USD for clients abroad, IDR for clients in Indonesia." },
  summary: {
    pack: "Package",
    services: "Services",
    video: "AI Content",
    social: "Social media",
    care: "After launch",
    estimate: "Estimate",
    onceTotal: "One-time total",
    perMonthTotal: "Per month",
    perYearTotal: "Per year",
    saving: "Launch saving",
    custom: "Custom",
    none: "None",
  },
};

const id: PricingText = {
  from: "Mulai dari",
  regular: "Harga normal",
  regularFrom: `Harga normal · mulai klien ke-${LAUNCH_CLIENTS + 1}`,
  launch: `Harga launching · ${LAUNCH_CLIENTS} klien pertama`,
  launchNote: `Angka yang dicoret adalah harga normal kami, yang berlaku mulai klien ke-${LAUNCH_CLIENTS + 1}. Harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama.`,
  save: "Hemat",
  sealWord: "Hemat",
  recommended: "Rekomendasi kami",
  paidMonthly: "Kalau bayar bulanan setahun",
  paidOnce: "Bayar sekali setahun",
  ticket: { upTo: "Hemat sampai", title: `Harga launching untuk ${LAUNCH_CLIENTS} klien pertama`, text: `Mulai klien ke-${LAUNCH_CLIENTS + 1}, harga yang dicoret yang berlaku.`, perk: "Perawatan bulan pertama gratis" },
  vsSingles: "lebih hemat dibanding beli layanannya satu per satu",
  askPack: (name, price) => `Halo ADFA STONES, saya tertarik paket ${name} (${price}) di adfastones.com. Bisnis saya:`,
  perMonth: "per bulan",
  perYear: "per tahun",
  once: "sekali bayar",
  free: "Gratis",
  firstMonthFree: "Bulan pertama gratis, setelah itu Anda yang memilih. Tidak ada tagihan otomatis.",
  perChange: "per perubahan",
  bundles: {
    foundation: { name: "Foundation", tagline: "Website plus data analytics & dashboard.", bestFor: "Pondasi setiap bisnis: rumah sendiri di internet dan angka-angka Anda di satu layar." },
    pillar: { name: "Pillar", tagline: "Foundation plus chatbot AI.", bestFor: "Semua isi Foundation, plus asisten yang menjawab pelanggan Anda saat Anda tidur." },
    keystone: { name: "Keystone", tagline: "Semuanya, sampai workflow optimization.", bestFor: "Batu yang mengunci semuanya: Pillar plus pekerjaan rutin yang berjalan sendiri." },
  },
  bundleIncludes: [`${REVISIONS.included} putaran revisi, dijamin`, `Perbaikan gratis ${FIX_DAYS} hari setelah launch`, "Perawatan bulan pertama gratis", "AI Content sebagai tambahan opsional"],
  videoAddOn: "Tambahkan AI Content ke paket mana pun",
  single: { websites: "Website", "data-dashboards": "Data analytics & dashboard", "ai-chatbots": "Chatbot AI", automation: "Workflow optimization" },
  video: { one: { name: "Satu video AI", meta: `Maksimal ${VIDEO_SECONDS} detik, 3–5 hari kerja` }, monthly: { name: `${VIDEO.monthly.videos} video AI per bulan`, meta: `Maksimal ${VIDEO_SECONDS} detik per video, kira-kira tiap sepuluh hari` } },
  videoNone: "Belum dipilih",
  posts: (n) => ({ name: n === 1 ? "Satu postingan AI" : `${n} postingan AI`, meta: `Satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide${n === 1 ? "" : " per postingan"}` }),
  social: {
    name: "Social media handling",
    short: "Sosmed",
    none: "Tanpa social media handling",
    days: (n) => `${n} hari`,
    daily: { 1: "1 konten per hari", 2: "1 Reels dan 1 postingan tiap hari" },
    dailyShort: { 1: "1 konten per hari", 2: "2 konten per hari" },
    upload: { studio: "Kami yang upload", self: "Anda upload sendiri" },
    profile: "Foto profil dan bio baru",
    profileIncluded: "Sudah termasuk foto profil dan bio",
    perDay: "per hari",
    perPiece: "per konten",
  },
  care: {
    payg: { name: "Tanpa langganan", meta: "Bayar hanya saat butuh" },
    monthly: { name: "Perawatan bulanan", meta: "Berhenti kapan saja" },
    yearly: { name: "Terima beres setahun", meta: "Sekali bayar, termasuk domain dan hosting" },
  },
  revisions: `${REVISIONS.included} putaran revisi termasuk, dijamin`,
  extraRevision: "Putaran revisi tambahan: {extraRound}",
  fixes: `Error dari kami diperbaiki gratis ${FIX_DAYS} hari setelah launch`,
  thirdParty: "Domain, hosting, WhatsApp, serta pemakaian AI untuk chatbot dan otomasi ditanggung Anda sesuai biaya asli, tanpa markup. Harga video dan postingan AI sudah termasuk biaya AI-nya.",
  thirdPartyYearly: "Di paket setahun, domain dan hosting standar sudah termasuk. Biaya WhatsApp tetap terpisah karena tergantung ramainya chat.",
  currency: { label: "Mata uang", names: { USD: "Dolar AS", IDR: "Rupiah" }, note: "IDR untuk klien di Indonesia, USD untuk klien di luar negeri." },
  summary: {
    pack: "Paket",
    services: "Layanan",
    video: "AI Content",
    social: "Sosmed",
    care: "Setelah launch",
    estimate: "Perkiraan",
    onceTotal: "Total sekali bayar",
    perMonthTotal: "Per bulan",
    perYearTotal: "Per tahun",
    saving: "Hemat harga launching",
    custom: "Custom",
    none: "Tidak ada",
  },
};

export function pricingFor(lang: Lang): PricingText {
  return lang === "id" ? id : en;
}

/** The name of a quote line, e.g. "Pillar", "Workflow optimization", "One video", "Done for a year". */
export function lineName(line: Pick<QuoteLine, "id">, lang: Lang): string {
  const t = pricingFor(lang);
  const [kind, key] = line.id.split(":") as [QuoteLine["kind"], string];
  if (kind === "bundle") return t.bundles[key as BundleId]?.name ?? key;
  if (kind === "service") return t.single[key as SingleId] ?? key;
  if (kind === "video") return t.video[key as Exclude<VideoId, "none">]?.name ?? key;
  if (kind === "posts") return t.posts(Number(key)).name;
  if (kind === "social") {
    if (key === "profile") return t.social.profile;
    const match = /^(\d+)x([12])$/.exec(key);
    return match ? `${t.social.name} · ${t.social.days(Number(match[1]))} · ${t.social.dailyShort[Number(match[2]) as SocialDaily]}` : t.social.name;
  }
  return t.care[key as CareId]?.name ?? key;
}

/** "Social media handling 30 days, 1 piece of content a day, we post for you": a plan in one line. */
export function socialTitle(plan: SocialPlan, lang: Lang): string {
  const t = pricingFor(lang).social;
  return `${t.name} ${t.days(plan.days)} · ${t.dailyShort[plan.daily]} · ${t.upload[plan.upload].toLowerCase()}${plan.profile ? ` · ${t.profile.toLowerCase()}` : ""}`;
}

/** What was chosen from AI Content, "One AI video + 5 AI posts", or an empty text when nothing was. */
export function contentTitle(selection: Selection, lang: Lang): string {
  const t = pricingFor(lang);
  return [selection.video === "none" ? "" : t.video[selection.video].name, selection.posts ? t.posts(selection.posts).name : ""].filter(Boolean).join(" + ");
}

/** The totals as separate rows: one-off, per month, per year. Only the ones that apply. */
export function quoteTotalLines(q: Quote, lang: Lang): { label: string; value: string }[] {
  const t = pricingFor(lang);
  const rows: { label: string; value: string }[] = [];
  if (q.once) rows.push({ label: t.summary.onceTotal, value: formatMoney(q.once, q.currency, lang) });
  if (q.monthly) rows.push({ label: t.summary.perMonthTotal, value: formatMoney(q.monthly, q.currency, lang) });
  if (q.yearly) rows.push({ label: t.summary.perYearTotal, value: formatMoney(q.yearly, q.currency, lang) });
  return rows;
}

/** One line, e.g. "$219 one-time · $59 per month". */
export function quoteTotals(q: Quote, lang: Lang): string {
  const t = pricingFor(lang);
  const parts: string[] = [];
  if (q.once) parts.push(`${formatMoney(q.once, q.currency, lang)} ${t.once}`);
  if (q.monthly) parts.push(`${formatMoney(q.monthly, q.currency, lang)} ${t.perMonth}`);
  if (q.yearly) parts.push(`${formatMoney(q.yearly, q.currency, lang)} ${t.perYear}`);
  return parts.join(" · ") || (lang === "id" ? "Belum ada pilihan" : "Nothing chosen yet");
}

/** "Pillar + Workflow optimization · One video · Done for a year": the selection in a few words. */
export function selectionTitle(selection: Selection, lang: Lang): string {
  const t = pricingFor(lang);
  const parts: string[] = [];
  const base = [selection.bundle ? t.bundles[selection.bundle].name : "", ...selection.services.map((id) => t.single[id])].filter(Boolean);
  if (base.length) parts.push(base.join(" + "));
  const content = contentTitle(selection, lang);
  if (content) parts.push(content);
  if (selection.social) parts.push(`${t.social.short} ${t.social.days(selection.social.days)}`);
  if (selection.care !== "payg") parts.push(t.care[selection.care].name);
  return parts.join(" · ") || t.summary.custom;
}

/** The selection and its price as plain text lines, for the brief and the email. */
export function selectionLines(selection: Selection, lang: Lang, currency: Currency): string[] {
  const t = pricingFor(lang);
  const q = quote(selection, currency);
  const lines = [
    `${t.summary.pack}: ${selection.bundle ? t.bundles[selection.bundle].name : t.summary.custom}`,
    `${t.summary.services}: ${selectedServices(selection).map((id) => t.single[id]).join(", ") || t.summary.none}`,
    `${t.summary.video}: ${contentTitle(selection, lang) || t.videoNone}`,
    ...(selection.social ? [`${t.summary.social}: ${socialTitle(selection.social, lang)}`] : []),
    `${t.summary.care}: ${t.care[selection.care].name}`,
    `${t.summary.estimate}: ${quoteTotals(q, lang)}${q.saved ? ` (${t.launch.toLowerCase()}, ${t.summary.saving.toLowerCase()} ${formatMoney(q.saved, q.currency, lang)})` : ""}`,
  ];
  return lines;
}
