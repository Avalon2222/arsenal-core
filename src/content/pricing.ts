/**
 * Every published price of the studio, in one place. The package cards, the package
 * builder, the brief, the dashboard, the assistant and the search all read from here,
 * so a price is changed once and shows up everywhere.
 *
 * Launch pricing: the first LAUNCH_CLIENTS clients pay the `launch` figure; `regular`
 * is the price list that applies after that, and the one shown crossed out.
 */
import type { Lang } from "../lib/i18n.ts";

export type Money = { regular: number; launch: number };

/** The number of clients the launch prices are held for. */
export const LAUNCH_CLIENTS = 10;

export const SINGLE_IDS = ["websites", "data-dashboards", "ai-chatbots", "automation"] as const;
export type SingleId = (typeof SINGLE_IDS)[number];

/**
 * One service on its own: a "start from" price for the base scope described on its page.
 * A package must always cost less than any other way of buying the same services (a smaller
 * package plus singles included); tests/pricing.test.ts checks every combination.
 */
export const SINGLE: Record<SingleId, Money> = {
  websites: { regular: 3_500_000, launch: 699_999 },
  "data-dashboards": { regular: 1_900_000, launch: 499_999 },
  "ai-chatbots": { regular: 7_900_000, launch: 2_499_999 },
  automation: { regular: 8_900_000, launch: 2_499_999 },
};

export const BUNDLE_IDS = ["foundation", "pillar", "keystone"] as const;
export type BundleId = (typeof BUNDLE_IDS)[number];

export type Bundle = { id: BundleId; services: SingleId[]; price: Money; featured?: boolean };

/** The three packages. Each one holds the base scope of the services it lists. */
export const BUNDLES: Bundle[] = [
  { id: "foundation", services: ["websites", "data-dashboards"], price: { regular: 4_700_000, launch: 999_999 } },
  { id: "pillar", services: ["websites", "data-dashboards", "ai-chatbots"], price: { regular: 11_900_000, launch: 2_999_999 }, featured: true },
  { id: "keystone", services: ["websites", "data-dashboards", "ai-chatbots", "automation"], price: { regular: 19_900_000, launch: 4_999_999 } },
];

export function getBundle(id: string): Bundle | undefined {
  return BUNDLES.find((bundle) => bundle.id === id);
}

export const VIDEO_IDS = ["none", "one", "monthly"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

/** The longest video the price covers. The price already holds the AI cost of making it; a premium AI model is an upgrade. */
export const VIDEO_SECONDS = 30;

/** AI promo videos for Reels and TikTok: one at a time, or three every month. */
export const VIDEO = {
  one: { regular: 500_000, launch: 299_999 },
  monthly: { regular: 1_250_000, launch: 799_999, videos: 3 },
} as const;

export const CARE_IDS = ["payg", "monthly", "yearly"] as const;
export type CareId = (typeof CARE_IDS)[number];

/** After launch. Nothing is charged automatically: the client picks one of these, and the first month is free for everyone. */
export const CARE = {
  /** No subscription. Changes are paid for one at a time, from this amount. */
  payg: { perChange: 149_999 },
  monthly: { price: 299_999, freeMonths: 1 },
  yearly: { price: 2_499_999 },
} as const;

/** Revisions: this many rounds are included in every project; more are paid per round. */
export const REVISIONS = { included: 2, extra: 149_999 } as const;

/** Days after launch during which errors in the work are fixed for free, in every package. */
export const FIX_DAYS = 60;

/* ---------- money ---------- */

/** 999999 → "Rp 999.999" (id) or "IDR 999,999" (en). */
export function formatIdr(value: number, lang: Lang): string {
  const digits = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 0 }).format(Math.round(value));
  return lang === "id" ? `Rp ${digits}` : `IDR ${digits}`;
}

/** 1200000 → "Rp 1,2 juta" / "IDR 1.2M", for tight spots such as a phone's summary bar. */
export function formatIdrShort(value: number, lang: Lang): string {
  if (value >= 1_000_000) {
    const m = Math.round(value / 100_000) / 10;
    const digits = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 1 }).format(m);
    return lang === "id" ? `Rp ${digits} jt` : `IDR ${digits}M`;
  }
  return formatIdr(value, lang);
}

/* ---------- a client's selection ---------- */

export type Selection = {
  bundle: BundleId | null;
  /** Single services added on their own, never ones the bundle already holds. */
  services: SingleId[];
  video: VideoId;
  care: CareId;
};

export const EMPTY_SELECTION: Selection = { bundle: null, services: [], video: "none", care: "payg" };

const isSingle = (value: unknown): value is SingleId => typeof value === "string" && (SINGLE_IDS as readonly string[]).includes(value);
const isBundle = (value: unknown): value is BundleId => typeof value === "string" && (BUNDLE_IDS as readonly string[]).includes(value);
const isVideo = (value: unknown): value is VideoId => typeof value === "string" && (VIDEO_IDS as readonly string[]).includes(value);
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
  };
}

/** Reads a selection sent by a browser, or null when there is none worth keeping. */
export function readSelection(value: unknown): Selection | null {
  if (!value || typeof value !== "object") return null;
  const selection = cheapestFor(normalizeSelection(value as Partial<Selection>));
  return isEmptySelection(selection) ? null : selection;
}

export function isEmptySelection(selection: Selection): boolean {
  return !selection.bundle && selection.services.length === 0 && selection.video === "none" && selection.care === "payg";
}

/** Everything the selection covers, bundle services first. */
export function selectedServices(selection: Selection): SingleId[] {
  const inBundle = selection.bundle ? getBundle(selection.bundle)!.services : [];
  return SINGLE_IDS.filter((id) => inBundle.includes(id) || selection.services.includes(id));
}

/** What the one-off part of a selection costs at launch prices. */
function onceLaunch(selection: Selection): number {
  const bundle = selection.bundle ? getBundle(selection.bundle)!.price.launch : 0;
  return bundle + selection.services.reduce((total, id) => total + SINGLE[id].launch, 0);
}

/**
 * The cheapest way to buy exactly the services of a selection: the package that saves most, with
 * the rest as single services. Videos and care stay as chosen. The builder and the brief both run
 * a selection through this, so nobody is quoted more than the price list allows.
 */
export function cheapestFor(input: Selection): Selection {
  const selection = normalizeSelection(input);
  const wanted = selectedServices(selection);
  let best: Selection = { ...selection, bundle: null, services: wanted };
  for (const bundle of BUNDLES) {
    if (!bundle.services.every((id) => wanted.includes(id))) continue;
    const candidate = normalizeSelection({ ...selection, bundle: bundle.id, services: wanted });
    if (onceLaunch(candidate) < onceLaunch(best)) best = candidate;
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
export function betterOffer(input: Selection): Offer | null {
  const selection = cheapestFor(input);
  const wanted = selectedServices(selection);
  if (!wanted.length) return null;
  const now = onceLaunch(selection);
  let best: Offer | null = null;
  for (const bundle of BUNDLES) {
    const adds = bundle.services.filter((id) => !wanted.includes(id));
    if (!adds.length) continue;
    const candidate = normalizeSelection({ ...selection, bundle: bundle.id, services: wanted });
    const extra = onceLaunch(candidate) - now;
    const worth = adds.reduce((total, id) => total + SINGLE[id].launch, 0);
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
  if (selection.care !== "payg") params.set("care", selection.care);
  return params;
}

export function selectionFromParams(params: URLSearchParams): Selection {
  return cheapestFor({
    bundle: params.get("bundle") as BundleId | null,
    services: (params.get("services") || "").split(",").filter(Boolean) as SingleId[],
    video: (params.get("video") || "none") as VideoId,
    care: (params.get("care") || "payg") as CareId,
  } as Selection);
}

/* ---------- what the launch price saves ---------- */

/** A year of monthly care, the figure the yearly plan is compared with. */
export const CARE_YEAR_BY_MONTH = CARE.monthly.price * 12;

export type Discount = { percent: number; saved: number };

/** The saving on one price, or null when there is none. The percentage is rounded down, so it never promises more than it gives. */
export function discountOf({ regular, launch }: Money): Discount | null {
  if (!(regular > launch) || launch < 0) return null;
  return { percent: Math.floor(((regular - launch) / regular) * 100), saved: regular - launch };
}

/** What a package saves against its services bought one by one, at launch prices. */
export function bundleSaving(bundle: Bundle): number {
  return bundle.services.reduce((total, id) => total + SINGLE[id].launch, 0) - bundle.price.launch;
}

/** The largest percentage in a list of prices, for "save up to". */
export function topPercent(prices: Money[]): number {
  return Math.max(0, ...prices.map((price) => discountOf(price)?.percent ?? 0));
}

/* ---------- the price of a selection ---------- */

export type QuoteLine = {
  /** "bundle:pillar", "service:automation", "video:one", "care:yearly" */
  id: string;
  kind: "bundle" | "service" | "video" | "care";
  period: "once" | "month" | "year";
  regular: number;
  launch: number;
};

export type Quote = {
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

export function quote(input: Selection): Quote {
  const selection = normalizeSelection(input);
  const lines: QuoteLine[] = [];
  if (selection.bundle) {
    const bundle = getBundle(selection.bundle)!;
    lines.push({ id: `bundle:${bundle.id}`, kind: "bundle", period: "once", ...bundle.price });
  }
  for (const id of selection.services) lines.push({ id: `service:${id}`, kind: "service", period: "once", ...SINGLE[id] });
  if (selection.video === "one") lines.push({ id: "video:one", kind: "video", period: "once", regular: VIDEO.one.regular, launch: VIDEO.one.launch });
  if (selection.video === "monthly") lines.push({ id: "video:monthly", kind: "video", period: "month", regular: VIDEO.monthly.regular, launch: VIDEO.monthly.launch });
  if (selection.care === "monthly") lines.push({ id: "care:monthly", kind: "care", period: "month", regular: CARE.monthly.price, launch: CARE.monthly.price });
  if (selection.care === "yearly") lines.push({ id: "care:yearly", kind: "care", period: "year", regular: CARE.yearly.price, launch: CARE.yearly.price });
  const sum = (period: QuoteLine["period"], key: "launch" | "regular") => lines.filter((line) => line.period === period).reduce((total, line) => total + line[key], 0);
  const once = sum("once", "launch");
  const onceRegular = sum("once", "regular");
  return { lines, once, onceRegular, monthly: sum("month", "launch"), yearly: sum("year", "launch"), saved: onceRegular - once };
}

/** Reads a stored quote back from JSON, or null when it is not one. */
export function readQuote(value: unknown): Quote | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Quote>;
  if (!Array.isArray(raw.lines) || typeof raw.once !== "number") return null;
  return { lines: raw.lines as QuoteLine[], once: raw.once, onceRegular: Number(raw.onceRegular) || 0, monthly: Number(raw.monthly) || 0, yearly: Number(raw.yearly) || 0, saved: Number(raw.saved) || 0 };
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
  /** "7 of 10 launch places left", from the number of clients so far. */
  placesLeft: (left: number) => string;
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
  care: Record<CareId, { name: string; meta: string }>;
  revisions: string;
  extraRevision: string;
  fixes: string;
  thirdParty: string;
  thirdPartyYearly: string;
  summary: { pack: string; services: string; video: string; care: string; estimate: string; onceTotal: string; perMonthTotal: string; perYearTotal: string; saving: string; custom: string; none: string };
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
  placesLeft: (left) => `${left} of ${LAUNCH_CLIENTS} launch places left`,
  vsSingles: "less than the same services bought one by one",
  askPack: (name, price) => `Hello ADFA STONES, I am interested in the ${name} package (${price}) on adfastones.com. My business:`,
  perMonth: "per month",
  perYear: "per year",
  once: "one-time",
  free: "Free",
  firstMonthFree: "First month free, then you choose. Nothing is charged automatically.",
  perChange: "per change",
  bundles: {
    foundation: { name: "Foundation", tagline: "A website and a dashboard.", bestFor: "The ground every business stands on: a home online and your numbers on one screen." },
    pillar: { name: "Pillar", tagline: "Foundation plus an AI chatbot.", bestFor: "Everything in Foundation, plus an assistant that answers your customers while you sleep." },
    keystone: { name: "Keystone", tagline: "Everything, website to automation.", bestFor: "The stone that locks it all together: Pillar plus the routine work done by itself." },
  },
  bundleIncludes: [`${REVISIONS.included} revision rounds, guaranteed`, `${FIX_DAYS} days of free fixes after launch`, "First month of care free", "AI promo videos as an optional add-on"],
  videoAddOn: "Add AI promo videos to any package",
  single: { websites: "Website", "data-dashboards": "Dashboard", "ai-chatbots": "AI chatbot", automation: "Automation" },
  video: { one: { name: "One AI video", meta: `Up to ${VIDEO_SECONDS} seconds, 3–5 working days` }, monthly: { name: `${VIDEO.monthly.videos} AI videos a month`, meta: `Up to ${VIDEO_SECONDS} seconds each, about one every ten days` } },
  videoNone: "No videos",
  care: {
    payg: { name: "Pay as you go", meta: "No subscription" },
    monthly: { name: "Monthly care", meta: "Cancel any time" },
    yearly: { name: "Done for a year", meta: "One payment, domain and hosting included" },
  },
  revisions: `${REVISIONS.included} revision rounds included, guaranteed`,
  extraRevision: `Extra revision round: ${formatIdr(REVISIONS.extra, "en")}`,
  fixes: `Errors in our work fixed free for ${FIX_DAYS} days after launch`,
  thirdParty: "Domain, hosting, WhatsApp and the AI usage of chatbots and automations are paid by you at cost, with no markup. AI video prices already include the AI cost.",
  thirdPartyYearly: "In the yearly plan, a standard domain and hosting are included. WhatsApp fees stay separate because they depend on how busy your chat is.",
  summary: {
    pack: "Package",
    services: "Services",
    video: "AI videos",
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
  placesLeft: (left) => `Tersisa ${left} dari ${LAUNCH_CLIENTS} slot launching`,
  vsSingles: "lebih hemat dibanding beli layanannya satu per satu",
  askPack: (name, price) => `Halo ADFA STONES, saya tertarik paket ${name} (${price}) di adfastones.com. Bisnis saya:`,
  perMonth: "per bulan",
  perYear: "per tahun",
  once: "sekali bayar",
  free: "Gratis",
  firstMonthFree: "Bulan pertama gratis, setelah itu Anda yang memilih. Tidak ada tagihan otomatis.",
  perChange: "per perubahan",
  bundles: {
    foundation: { name: "Foundation", tagline: "Website dan dashboard.", bestFor: "Pondasi setiap bisnis: rumah sendiri di internet dan angka-angka Anda di satu layar." },
    pillar: { name: "Pillar", tagline: "Foundation plus chatbot AI.", bestFor: "Semua isi Foundation, plus asisten yang menjawab pelanggan Anda saat Anda tidur." },
    keystone: { name: "Keystone", tagline: "Semuanya, sampai otomasi.", bestFor: "Batu yang mengunci semuanya: Pillar plus pekerjaan rutin yang berjalan sendiri." },
  },
  bundleIncludes: [`${REVISIONS.included} putaran revisi, dijamin`, `Perbaikan gratis ${FIX_DAYS} hari setelah launch`, "Perawatan bulan pertama gratis", "Video promosi AI sebagai tambahan opsional"],
  videoAddOn: "Tambahkan video promosi AI ke paket mana pun",
  single: { websites: "Website", "data-dashboards": "Dashboard", "ai-chatbots": "Chatbot AI", automation: "Otomasi" },
  video: { one: { name: "Satu video AI", meta: `Maksimal ${VIDEO_SECONDS} detik, 3–5 hari kerja` }, monthly: { name: `${VIDEO.monthly.videos} video AI per bulan`, meta: `Maksimal ${VIDEO_SECONDS} detik per video, kira-kira tiap sepuluh hari` } },
  videoNone: "Tanpa video",
  care: {
    payg: { name: "Tanpa langganan", meta: "Bayar hanya saat butuh" },
    monthly: { name: "Perawatan bulanan", meta: "Berhenti kapan saja" },
    yearly: { name: "Terima beres setahun", meta: "Sekali bayar, termasuk domain dan hosting" },
  },
  revisions: `${REVISIONS.included} putaran revisi termasuk, dijamin`,
  extraRevision: `Putaran revisi tambahan: ${formatIdr(REVISIONS.extra, "id")}`,
  fixes: `Error dari kami diperbaiki gratis ${FIX_DAYS} hari setelah launch`,
  thirdParty: "Domain, hosting, WhatsApp, serta pemakaian AI untuk chatbot dan otomasi ditanggung Anda sesuai biaya asli, tanpa markup. Harga video AI sudah termasuk biaya AI-nya.",
  thirdPartyYearly: "Di paket setahun, domain dan hosting standar sudah termasuk. Biaya WhatsApp tetap terpisah karena tergantung ramainya chat.",
  summary: {
    pack: "Paket",
    services: "Layanan",
    video: "Video AI",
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

/** The name of a quote line, e.g. "Pillar", "Automation", "One video", "Done for a year". */
export function lineName(line: Pick<QuoteLine, "id">, lang: Lang): string {
  const t = pricingFor(lang);
  const [kind, key] = line.id.split(":") as [QuoteLine["kind"], string];
  if (kind === "bundle") return t.bundles[key as BundleId]?.name ?? key;
  if (kind === "service") return t.single[key as SingleId] ?? key;
  if (kind === "video") return t.video[key as Exclude<VideoId, "none">]?.name ?? key;
  return t.care[key as CareId]?.name ?? key;
}

/** One line per period, e.g. "IDR 2,999,999 one-time · IDR 799,999 per month". */
/** The totals as separate rows: one-off, per month, per year. Only the ones that apply. */
export function quoteTotalLines(q: Quote, lang: Lang): { label: string; value: string }[] {
  const t = pricingFor(lang);
  const rows: { label: string; value: string }[] = [];
  if (q.once) rows.push({ label: t.summary.onceTotal, value: formatIdr(q.once, lang) });
  if (q.monthly) rows.push({ label: t.summary.perMonthTotal, value: formatIdr(q.monthly, lang) });
  if (q.yearly) rows.push({ label: t.summary.perYearTotal, value: formatIdr(q.yearly, lang) });
  return rows;
}

export function quoteTotals(q: Quote, lang: Lang): string {
  const t = pricingFor(lang);
  const parts: string[] = [];
  if (q.once) parts.push(`${formatIdr(q.once, lang)} ${t.once}`);
  if (q.monthly) parts.push(`${formatIdr(q.monthly, lang)} ${t.perMonth}`);
  if (q.yearly) parts.push(`${formatIdr(q.yearly, lang)} ${t.perYear}`);
  return parts.join(" · ") || (lang === "id" ? "Belum ada pilihan" : "Nothing chosen yet");
}

/** "Pillar + Automation · One video · Done for a year": the selection in a few words. */
export function selectionTitle(selection: Selection, lang: Lang): string {
  const t = pricingFor(lang);
  const parts: string[] = [];
  const base = [selection.bundle ? t.bundles[selection.bundle].name : "", ...selection.services.map((id) => t.single[id])].filter(Boolean);
  if (base.length) parts.push(base.join(" + "));
  if (selection.video !== "none") parts.push(t.video[selection.video].name);
  if (selection.care !== "payg") parts.push(t.care[selection.care].name);
  return parts.join(" · ") || t.summary.custom;
}

/** The selection and its price as plain text lines, for the brief and the email. */
export function selectionLines(selection: Selection, lang: Lang): string[] {
  const t = pricingFor(lang);
  const q = quote(selection);
  const lines = [
    `${t.summary.pack}: ${selection.bundle ? t.bundles[selection.bundle].name : t.summary.custom}`,
    `${t.summary.services}: ${selectedServices(selection).map((id) => t.single[id]).join(", ") || t.summary.none}`,
    `${t.summary.video}: ${selection.video === "none" ? t.videoNone : t.video[selection.video].name}`,
    `${t.summary.care}: ${t.care[selection.care].name}`,
    `${t.summary.estimate}: ${quoteTotals(q, lang)}${q.saved ? ` (${t.launch.toLowerCase()}, ${t.summary.saving.toLowerCase()} ${formatIdr(q.saved, lang)})` : ""}`,
  ];
  return lines;
}
