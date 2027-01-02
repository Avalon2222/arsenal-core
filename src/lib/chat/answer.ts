/**
 * Quick-answers mode: replies composed straight from the site content, with no language model.
 * It runs when no API key is configured or every model is busy, so the assistant never goes dark.
 * It only says what is written down in content/, and says so when a question is outside it.
 */
import { detectIndustry } from "../../content/industries.ts";
import type { Industry } from "../../content/industries.ts";
import { getService, getServiceFor, isPostPack, projectServicesFor, servicesFor } from "../../content/services.ts";
import type { Service } from "../../content/services.ts";
import { betterOffer, BUNDLES, CARE, cheapestFor, currencyOf, EMPTY_SELECTION, fillAmounts, FIX_DAYS, formatMoney, getBundle, LAUNCH_CLIENTS, launchOf, NOTHING, onceLaunch, POSTS, pricingFor, regularOf, REVISIONS, SINGLE, SINGLE_IDS, SOCIAL, SOCIAL_TERMS, VIDEO } from "../../content/pricing.ts";
import type { Amount, Bundle, Currency, SingleId } from "../../content/pricing.ts";
import { processSteps } from "../../content/process.ts";
import { contactChannels, site, siteText, whatsappLink } from "../../content/site.ts";
import { firstNameOf, statusWord } from "./person.ts";
import type { Person } from "./person.ts";
import { founders } from "../../content/team.ts";
import { visionFor } from "../../content/vision.ts";
import { conceptWorkFor, demoLink } from "../../content/work.ts";

export type Lang = "en" | "id";

const ID_WORDS = new Set(
  "apa apakah berapa bisa gimana bagaimana saya aku gue gua gw lu elu kami kita kamu harga biaya yang dan untuk buat bikin mau ada gak ga nggak ngga enggak tidak bukan dong kak halo hai kapan siapa dimana mana di ke layanan jasa paket bayar kalau kalo dengan tolong minta butuh perlu ingin pengen cara proses contoh perawatan bulanan otomasi situs toko usaha bisnis terima kasih makasih selamat pagi siang sore malam lama dulu juga atau dari ini itu sudah udah belum boleh kenapa mengapa punya nomor hubungi kontak tim kalian anda alamat kantor lokasi revisi kali dapat dapet ambil enaknya sebaiknya mending cocok murah mahal lebih dibanding dibandingkan bedanya beda sama aja saja nih sih deh banget gratis termasuk bulan tahun hari minggu jualan pelanggan sekalian tambah ditambah pakai pake soal tentang".split(
    " ",
  ),
);

/** Common English words. A message with none of either kind says nothing about its language. */
const EN_WORDS = new Set(
  "what how much many is are was the do does did you your can could would should i we my our please which who where when why price prices cost costs long take takes need want have has with for and of to a an it this that there any in on at about tell me give show hello hi hey thanks thank yes no not or if than cheaper better between".split(
    " ",
  ),
);

const SERVICE_WORDS: Record<string, string[]> = {
  websites: [
    "website", "websites", "web", "site", "sites", "landing", "homepage", "profile", "situs", "laman", "domain", "seo", "ecommerce", "shop", "store", "toko", "catalogue", "catalog", "katalog", "blog",
  ],
  "ai-chatbots": [
    "chatbot", "chatbots", "bot", "bots", "whatsapp", "wa", "assistant", "asisten", "ai", "telegram", "discord", "autoreply", "cs", "llm", "gpt",
  ],
  "data-dashboards": [
    "dashboard", "dashboards", "dasbor", "chart", "charts", "grafik", "excel", "sheets", "spreadsheet", "spreadsheets", "analytics", "analytic", "analitik", "analisis", "kpi", "visualization", "visualisasi", "data", "sales", "penjualan", "stok", "stock",
  ],
  automation: [
    "automation", "automations", "automate", "automated", "automating", "workflow", "workflows", "optimization", "optimisation", "optimize", "optimasi", "optimalisasi", "otomasi", "otomatis", "otomatisasi", "invoice", "invoices", "recap", "rekap", "report", "reports", "laporan", "script", "scripts", "integration", "integrations", "integrasi",
  ],
  "promo-videos": [
    "video", "videos", "reels", "reel", "tiktok", "instagram", "ig", "konten", "content", "promo", "iklan", "short", "shorts", "editing", "editor", "foto", "photo", "photos", "gambar", "image", "images", "carousel", "postingan", "post", "posts", "feed",
  ],
  "social-media": [
    "konten", "content", "sosmed", "socmed", "medsos", "social", "media", "admin", "handling", "handle", "posting", "postingan", "post", "posts", "feed", "followers", "follower", "caption", "upload", "kelola", "manage", "managed", "akun", "account", "harian", "daily", "kalender", "calendar", "jadwal", "schedule", "engagement", "instagram", "tiktok", "ig",
  ],
  "care-plans": [
    "maintenance", "maintain", "care", "hosting", "backup", "backups", "monthly", "retainer", "support", "perawatan", "bulanan", "update", "updates", "uptime", "tahunan", "yearly", "langganan", "subscription",
  ],
};

const TOPIC_WORDS: Record<string, string[]> = {
  price: ["price", "prices", "pricing", "priced", "cost", "costs", "much", "fee", "fees", "rate", "rates", "budget", "cheap", "cheapest", "expensive", "quote", "harga", "biaya", "tarif", "murah", "mahal", "paket", "package", "packages", "tier", "tiers", "berapa", "foundation", "pillar", "keystone", "bundle", "bundles", "launching", "launch", "usd", "dollar", "dollars", "dolar", "idr", "rupiah"],
  time: ["long", "timeline", "timelines", "fast", "quick", "quickly", "days", "weeks", "deadline", "soon", "lama", "cepat", "kapan", "hari", "minggu", "selesai", "durasi", "turnaround", "deliver", "delivery"],
  payment: ["payment", "payments", "pay", "paying", "deposit", "upfront", "installment", "installments", "transfer", "dp", "bayar", "pembayaran", "cicil", "cicilan", "termin", "refund"],
  process: ["process", "steps", "step", "proses", "langkah", "alur", "mulai", "begin", "start", "started", "onboarding", "blueprint", "brief"],
  contact: ["contact", "reach", "call", "email", "mail", "talk", "meet", "meeting", "book", "hire", "hubungi", "kontak", "nomor", "telepon", "telp", "konsultasi", "consult", "consultation", "phone", "number"],
  work: ["portfolio", "portofolio", "examples", "example", "projects", "case", "cases", "clients", "client", "sample", "samples", "contoh", "hasil", "karya", "proyek", "klien", "references", "reference", "testimonials"],
  team: ["who", "team", "founder", "founders", "people", "company", "studio", "siapa", "tim", "pendiri", "adam", "alfarez", "owner", "behind"],
  vision: ["visi", "misi", "vision", "mission"],
  ownership: ["own", "owns", "ownership", "source", "lock", "milik", "kepemilikan", "rights", "copyright"],
  extras: ["hidden", "additional", "extra", "tambahan", "included", "include", "includes", "termasuk"],
  changes: ["revision", "revisions", "revisi", "revise", "revised", "changes", "change", "ubah", "perubahan", "guarantee", "warranty", "garansi", "bug", "bugs", "fix", "fixes", "jaminan"],
  tech: ["stack", "tech", "technology", "technologies", "framework", "wordpress", "nextjs", "python", "react", "teknologi", "wix", "shopify", "webflow"],
  location: ["where", "based", "located", "location", "office", "remote", "country", "city", "lokasi", "dimana", "kantor", "alamat", "address", "domisili", "berlokasi", "offline", "visit", "datang", "mampir", "ketemu", "bertemu"],
  language: ["language", "languages", "english", "indonesian", "inggris", "bilingual"],
  discount: ["discount", "discounts", "diskon", "nego", "negotiate", "cheaper", "kurang", "potongan"],
  recommend: ["recommend", "recommendation", "suggest", "which", "best", "cocok", "rekomendasi", "saran", "sarankan", "pilih", "choose", "right", "enaknya", "sebaiknya", "bagusnya", "should", "fit", "fits", "suit", "suits", "suitable"],
  compare: ["compare", "compared", "comparison", "versus", "vs", "difference", "differences", "different", "dibanding", "dibandingkan", "banding", "bandingkan", "beda", "bedanya", "perbedaan", "selisih", "mending", "cheaper"],
  identity: ["human", "robot", "real", "manusia", "orang"],
  services: ["services", "service", "offer", "offers", "offering", "layanan", "jasa", "provide", "sell"],
  greeting: ["hi", "hello", "hey", "halo", "hai", "hallo", "pagi", "siang", "sore", "malam", "assalamualaikum", "yo"],
  thanks: ["thanks", "thank", "thx", "makasih", "terima", "appreciate", "nuhun"],
};

/** Every word the answers react to, so "kantornya" and "berapakah" can be read as "kantor" and "berapa". */
let known: Set<string> | undefined;
function knownWords(): Set<string> {
  known ??= new Set([...ID_WORDS, ...Object.values(SERVICE_WORDS).flat(), ...Object.values(TOPIC_WORDS).flat()]);
  return known;
}

/** Drops an Indonesian ending (-nya, -kah, -lah) when what is left is a word we know. */
function stem(token: string): string {
  const match = token.length > 5 ? token.match(/^(.+)(nya|kah|lah)$/) : null;
  return match && knownWords().has(match[1]!) ? match[1]! : token;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/next\.js/g, "nextjs")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map(stem);
}

/** The language a text is clearly written in, or null when it carries no sign of either. */
function languageSign(text: string): Lang | null {
  const tokens = tokenize(text);
  const id = tokens.filter((word) => ID_WORDS.has(word)).length;
  const en = tokens.filter((word) => EN_WORDS.has(word)).length;
  if (id > 0 && id * 2 >= en) return "id";
  return en > 0 ? "en" : null;
}

/** @param fallback the language to assume for a text that shows neither, such as "website?" */
export function detectLang(text: string, fallback: Lang = "en"): Lang {
  return languageSign(text) ?? fallback;
}

/** Words that hint at a service but appear in plenty of unrelated questions. They count for less. */
const WEAK_WORDS = new Set(["web", "site", "sites", "shop", "store", "toko", "data", "sales", "stock", "stok", "penjualan", "support", "update", "updates", "monthly", "ai", "report", "reports", "laporan", "optimization", "optimisation", "optimize", "optimasi", "optimalisasi"]);

function score(tokens: string[], words: string[]): number {
  let total = 0;
  for (const token of tokens) if (words.includes(token)) total += WEAK_WORDS.has(token) ? 0.5 : 1;
  return total;
}

const DAILY = /\b((se)?tiap hari|sehari|harian|daily|every ?day)\b/i;

export function detectService(text: string): Service | undefined {
  const tokens = tokenize(text);
  let best: { slug: string; hits: number } | undefined;
  for (const [slug, words] of Object.entries(SERVICE_WORDS)) {
    const hits = score(tokens, words);
    if (hits > 0 && (!best || hits > best.hits)) best = { slug, hits };
  }
  // Both make videos and posts. Something new every day is the daily service, a few pieces are AI Content.
  if (best?.slug === "promo-videos" && DAILY.test(text) && score(tokens, SERVICE_WORDS["social-media"]!) > 0) best = { slug: "social-media", hits: best.hits };
  return best ? getService(best.slug) : undefined;
}

/** Every service a text touches on, the clearest first. */
export function servicesIn(text: string): string[] {
  const tokens = tokenize(text);
  return Object.entries(SERVICE_WORDS)
    .map(([slug, words]) => ({ slug, hits: score(tokens, words) }))
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((entry) => entry.slug);
}

function detectTopics(tokens: string[]): Set<string> {
  const found = new Set<string>();
  for (const [topic, words] of Object.entries(TOPIC_WORDS)) {
    if (score(tokens, words) > 0) found.add(topic);
  }
  return found;
}

/* ---------- answer builders ---------- */

/**
 * The currency of an answer: the one named in the question, otherwise the one the visitor picked on
 * the site or that goes with their phone number, otherwise the one that goes with their language.
 */
export function currencyFor(question: string, lang: Lang, known?: Currency): Currency {
  if (/\b(usd|dollars?|dolar)\b|\$/i.test(question)) return "USD";
  if (/\b(idr|rp|rupiah)\b/i.test(question)) return "IDR";
  return known ?? currencyOf(lang);
}

/** Writes the amounts of one answer: a listed figure, or with `sum` a figure already worked out in the answer's currency. */
type Money = { (amount: Amount): string; currency: Currency; sum: (value: number) => string };

function periodWord(period: "once" | "month" | "year", lang: Lang): string {
  const t = pricingFor(lang);
  return period === "month" ? t.perMonth : period === "year" ? t.perYear : t.once;
}

/** AI Content sells videos and feed posts, each with its own prices, so an answer says what one post is and never lets one pass for the other. */
function postNote(lang: Lang): string {
  return lang === "id"
    ? `Satu postingan adalah postingan biasa yang bukan video: satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide, lengkap dengan caption dan ${SOCIAL_TERMS.revisions} putaran revisi. Harga video dan postingan sudah termasuk biaya AI.`
    : `One post is a regular post that is not a video: a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides, with its caption and ${SOCIAL_TERMS.revisions} revision round. Video and post prices both include the AI cost.`;
}

/** One line per package: label, price (regular crossed out), name and delivery time. */
function packLine(lang: Lang, service: Service, money: Money): string {
  const t = pricingFor(lang);
  return service.packages
    .map((pack) => {
      const price = pack.price
        ? `${pack.price.IDR.launch < pack.price.IDR.regular ? `~~${money(regularOf(pack.price))}~~ ` : ""}**${money(launchOf(pack.price))}** ${periodWord(pack.period, lang)}`
        : `**${money(NOTHING)}**${pack.priceNote ? `, ${pack.priceNote.toLowerCase()}` : ""}`;
      const meta = lang === "id" ? pack.meta.replace("working days", "hari kerja").replace("weeks", "minggu") : pack.meta;
      return `- **${pack.name}** (${pack.label.toLowerCase()}): ${price}. ${pack.priceNote && pack.price ? `${pack.priceNote}. ` : ""}${meta}`;
    })
    .join("\n")
    .replace(/\s+\./g, ".") + (service.billing === "monthly" ? `\n\n${t.firstMonthFree}` : service.billing === "unit" ? `\n\n${postNote(lang)}` : "");
}

/** The published prices are launch prices for the first clients; the blueprint fixes the final figure. */
function priceNote(lang: Lang): string {
  return lang === "id"
    ? `Angka yang dicoret adalah harga normal, yang berlaku mulai klien ke-${LAUNCH_CLIENTS + 1}; harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama. Harga finalnya dikunci tertulis di blueprint sebelum pekerjaan dimulai. Susun kombinasi Anda sendiri di [penyusun paket](/build).`
    : `The crossed-out figure is the regular price, which applies from client ${LAUNCH_CLIENTS + 1} onwards; the launch price is held for our first ${LAUNCH_CLIENTS} clients. The final price is fixed in writing in your blueprint before work starts. Put your own mix together in [the package builder](/build).`;
}

function contactLink(lang: Lang): string {
  return lang === "id" ? "[formulir kontak](/#contact)" : "[the contact form](/#contact)";
}

function serviceLink(lang: Lang, service: Service): string {
  return lang === "id" ? `[Lihat detail ${service.shortName}](/services/${service.slug})` : `[See ${service.name} in detail](/services/${service.slug})`;
}

function briefLink(lang: Lang): string {
  return lang === "id" ? "[isi brief singkat](/#contact)" : "[send a short brief](/#contact)";
}

/** Where a question goes when the written answers run out: a founder on WhatsApp, or this chat when it already is WhatsApp. */
function askHuman(lang: Lang, onWhatsapp: boolean): string {
  const href = onWhatsapp ? "" : whatsappLink(lang);
  if (href) return lang === "id" ? `[tanya langsung ke founder lewat WhatsApp](${href})` : `[ask a founder on WhatsApp](${href})`;
  return onWhatsapp ? (lang === "id" ? "tulis saja di chat ini dan founder kami yang membalas" : "write it in this chat and a founder will reply") : briefLink(lang);
}

function serviceOverview(lang: Lang, service: Service, money: Money): string {
  if (lang === "id") {
    return `**${service.name}**: ${service.summaryId}\n\n${packLine(lang, service, money)}\n\n${serviceLink(lang, service)} atau ${briefLink(lang)}.`;
  }
  return `**${service.name}**: ${service.summary}\n\n${packLine(lang, service, money)}\n\n${serviceLink(lang, service)}, or ${briefLink(lang)} and we will get back to you with a quote.`;
}

function servicePricing(lang: Lang, service: Service, money: Money): string {
  const t = pricingFor(lang);
  if (service.billing === "monthly") {
    return lang === "id"
      ? `**${service.name}** tidak wajib, dan website tetap milik Anda. Tiga pilihan:\n\n${packLine(lang, service, money)}\n\n${t.thirdPartyYearly}`
      : `**${service.name}** is optional, and the website stays yours. Three options:\n\n${packLine(lang, service, money)}\n\n${t.thirdPartyYearly}`;
  }
  if (service.billing === "unit") {
    return lang === "id"
      ? `**${service.name}** bisa berdiri sendiri atau ditambahkan ke paket mana pun:\n\n${packLine(lang, service, money)}\n\n${priceNote(lang)}`
      : `**${service.name}** can stand alone or be added to any package:\n\n${packLine(lang, service, money)}\n\n${priceNote(lang)}`;
  }
  if (service.billing === "plan") {
    const row = (days: 7 | 30 | 90) => `- **${t.social.days(days)}**: ~~${money(regularOf(SOCIAL[1][days]))}~~ **${money(launchOf(SOCIAL[1][days]))}**`;
    return lang === "id"
      ? `**${service.name}** dibayar sekali untuk periode yang Anda pilih, 7 sampai 90 hari, dengan satu konten per hari:\n\n${[7, 30, 90].map((days) => row(days as 7 | 30 | 90)).join("\n")}\n\nDurasi lain (14, 21, 45, 60 hari) dan pilihan dua konten per hari (satu Reels dan satu postingan tiap hari, 30 hari ~~${money(regularOf(SOCIAL[2][30]))}~~ **${money(launchOf(SOCIAL[2][30]))}**) ada di slider [halaman layanannya](/services/${service.slug}). Harganya sama baik kami yang upload maupun Anda sendiri. Foto profil dan bio baru termasuk mulai ${SOCIAL_TERMS.profileFreeFrom} hari.\n\n${priceNote(lang)}`
      : `**${service.name}** is paid once for the period you choose, 7 to 90 days, with one piece of content a day:\n\n${[7, 30, 90].map((days) => row(days as 7 | 30 | 90)).join("\n")}\n\nOther lengths (14, 21, 45, 60 days) and two pieces a day (a Reel and a post every day, 30 days ~~${money(regularOf(SOCIAL[2][30]))}~~ **${money(launchOf(SOCIAL[2][30]))}**) are on the slider on [the service page](/services/${service.slug}). The price is the same whether we publish or you do. A new profile photo and bio are included from ${SOCIAL_TERMS.profileFreeFrom} days.\n\n${priceNote(lang)}`;
  }
  const base = service.packages[0]!;
  const inBundles = BUNDLES.filter((bundle) => (bundle.services as string[]).includes(service.slug))
    .map((bundle) => `**${t.bundles[bundle.id].name}** (${money(launchOf(bundle.price))})`)
    .join(", ");
  return lang === "id"
    ? `**${service.name}** mulai dari ~~${money(regularOf(base.price!))}~~ **${money(launchOf(base.price!))}** untuk scope dasar (${base.name.toLowerCase()}, ${base.meta}). Termasuk ${REVISIONS.included} putaran revisi dan perbaikan gratis ${FIX_DAYS} hari. Upgrade seperti ${service.upgrades.slice(0, 2).join(" atau ").toLowerCase()} dihitung di blueprint. Juga termasuk dalam paket ${inBundles}.\n\n${priceNote(lang)}`
    : `**${service.name}** ${service.name.endsWith("s") ? "start" : "starts"} from ~~${money(regularOf(base.price!))}~~ **${money(launchOf(base.price!))}** for the base scope (${base.name.toLowerCase()}, ${base.meta}). That includes ${REVISIONS.included} revision rounds and ${FIX_DAYS} days of free fixes. Upgrades such as ${service.upgrades.slice(0, 2).join(" or ").toLowerCase()} are priced in the blueprint. Also part of the ${inBundles} packages.\n\n${priceNote(lang)}`;
}

function serviceTimeline(lang: Lang, service: Service): string {
  if (service.billing === "monthly") {
    return lang === "id"
      ? `**${service.name}** berjalan bulanan. Waktu respons tergantung paket:\n\n${service.packages.map((pack) => `- **${pack.label}**: ${pack.meta}`).join("\n")}`
      : `**${service.name}** runs month to month. Response time depends on the plan:\n\n${service.packages.map((pack) => `- **${pack.label}**: ${pack.meta}`).join("\n")}`;
  }
  if (service.billing === "plan") {
    return lang === "id"
      ? `**${service.name}** berjalan selama periode yang Anda pilih, 7 sampai 90 hari. Konten pertama tayang dalam ${SOCIAL_TERMS.startDays} hari kerja setelah brief dan bahan Anda kami terima, lalu satu (atau dua) konten setiap hari. Kalender tiap minggu Anda setujui dulu; kalau Anda terlambat menyetujui, jadwalnya bergeser dan periodenya tidak hangus.`
      : `**${service.name}** runs for the period you choose, 7 to 90 days. The first piece goes out within ${SOCIAL_TERMS.startDays} working days of your brief and materials arriving, then one (or two) every day. You approve each week's calendar first; if you are late, the schedule shifts and no days are lost.`;
  }
  const lines = service.packages.filter((pack) => !isPostPack(pack)).map((pack) => `- **${pack.name}**: ${pack.meta}`).join("\n");
  // The posts have no published delivery time: their cards say what a post is instead.
  const posts = service.packages.some(isPostPack) ? (lang === "id" ? " Untuk postingan, tanggal selesainya ditulis di blueprint sesuai jumlahnya." : " For posts, the date is written in your blueprint and depends on how many you order.") : "";
  return lang === "id"
    ? `Waktu pengerjaan **${service.name}**, dihitung sejak blueprint disetujui:\n\n${lines}\n\nUpgrade menambah waktu, dan tanggal pastinya tertulis di blueprint.${posts}`
    : `Delivery times for **${service.name}**, counted from the day you approve the blueprint:\n\n${lines}\n\nUpgrades add time, and the exact date is written into your blueprint.${posts}`;
}

function allPricing(lang: Lang, money: Money): string {
  const t = pricingFor(lang);
  const bundles = BUNDLES.map((bundle) => `- **${t.bundles[bundle.id].name}** (${t.bundles[bundle.id].tagline.replace(/\.$/, "")}): ~~${money(regularOf(bundle.price))}~~ **${money(launchOf(bundle.price))}**`).join("\n");
  const singles = (Object.keys(SINGLE) as SingleId[]).map((id) => `${t.single[id]} ${money(launchOf(SINGLE[id]))}`).join(", ");
  return lang === "id"
    ? `Tiga paket, sekali bayar:\n\n${bundles}\n\nLayanan satuan mulai dari: ${singles}. AI Content mulai ${money(launchOf(VIDEO.one.price))} per video dan ${money(launchOf(POSTS[1]))} per postingan; social media handling mulai ${money(launchOf(SOCIAL[1][7]))} untuk 7 hari. Perawatan tidak wajib: bulan pertama gratis, lalu ${money(CARE.payg.perChange)} per perubahan, ${money(CARE.monthly.price)} per bulan, atau ${money(CARE.yearly.price)} setahun. ${priceNote(lang)} [Semua harga](/pricing).`
    : `Three packages, paid once:\n\n${bundles}\n\nSingle services start from: ${singles}. AI Content from ${money(launchOf(VIDEO.one.price))} per video and ${money(launchOf(POSTS[1]))} per post; social media handling from ${money(launchOf(SOCIAL[1][7]))} for 7 days. Care is optional: the first month is free, then ${money(CARE.payg.perChange)} per change, ${money(CARE.monthly.price)} per month or ${money(CARE.yearly.price)} a year. ${priceNote(lang)} [All prices](/pricing).`;
}

function allTimelines(lang: Lang): string {
  const lines = projectServicesFor(lang).map((service) => `- **${service.shortName}**: ${service.packages[0]!.meta}`).join("\n");
  return lang === "id"
    ? `Untuk scope dasar tiap layanan:\n\n${lines}\n\nUpgrade menambah waktu. Dalam satu paket, layanan dikerjakan berdampingan, dan waktunya dihitung sejak blueprint disetujui.`
    : `For the base scope of each service:\n\n${lines}\n\nUpgrades add time. In a package the services are built side by side, and the clock starts when you approve the blueprint.`;
}

function servicesOverview(lang: Lang): string {
  const lines = servicesFor(lang)
    .map((service) => `- **[${service.name}](/services/${service.slug})**: ${lang === "id" ? service.summaryId : service.tagline}`)
    .join("\n");
  return lang === "id"
    ? `${site.name} mengerjakan tujuh hal untuk semua jenis bisnis dan perusahaan:\n\n${lines}\n\nCeritakan kebutuhan Anda, nanti saya tunjukkan paket yang paling pas, atau susun sendiri di [penyusun paket](/build).`
    : `${site.name} does seven things for every type of business and company:\n\n${lines}\n\nTell me what you need and I will point you to the package that fits, or put your own together in [the package builder](/build).`;
}

function processAnswer(lang: Lang): string {
  if (lang === "id") {
    return `Alurnya empat langkah:\n\n1. **Brief**: ceritakan kebutuhan Anda lewat call singkat atau tulisan.\n2. **Blueprint**: Anda menerima satu halaman berisi lingkup, harga, dan tanggal selesai.\n3. **Build**: tautan pratinjau privat tersedia sejak awal dan terus diperbarui.\n4. **Launch**: kami deploy, sambungkan domain, lalu serahkan semua akun beserta panduannya.\n\nMulai dari sini: ${briefLink(lang)}.`;
  }
  const lines = processSteps.map((step, index) => `${index + 1}. **${step.title}** (${step.when}): ${step.text}`).join("\n");
  return `Four steps:\n\n${lines}\n\nStart here: ${briefLink(lang)}.`;
}

function paymentAnswer(lang: Lang): string {
  return lang === "id"
    ? `Proyek dibayar 50% di awal dan 50% saat launch, lewat ${siteText.id.payment}. Perawatan tidak wajib: bulan pertama gratis, lalu bayar per perubahan, per bulan (berhenti kapan saja, tanpa tagihan otomatis), atau sekali setahun. Tidak ada biaya per jam: harganya tetap dan tertulis di blueprint.`
    : `Projects are ${site.terms.deposit}, by ${site.terms.payment}. Care is optional: the first month is free, then you pay per change, per month (cancel any time, nothing charged automatically) or once a year. There is no hourly meter: the price is fixed in your blueprint.`;
}

function contactAnswer(lang: Lang): string {
  const channels = contactChannels(lang)
    .map((channel) => `[${channel.label}](${channel.href})`)
    .join(lang === "id" ? " atau " : " or ");
  return lang === "id"
    ? `Cara tercepat: ${briefLink(lang)}, butuh sekitar satu menit dan langsung berisi hal yang kami perlukan untuk memberi penawaran. Bisa juga lewat ${channels}.`
    : `The fastest route is to ${briefLink(lang)}: it takes about a minute and gives us what we need to quote. You can also use ${channels}.`;
}

function workAnswer(lang: Lang, industry?: Industry): string {
  const all = conceptWorkFor(lang);
  const close = industry ? industry.work.map((slug) => all.find((item) => item.slug === slug)).filter((item) => item !== undefined) : [];
  const items = close.length ? close : all.slice(0, 4);
  const lines = items.map((item) => `- **[${item.title}](${demoLink(item.live, lang)})** (${item.kind})`).join("\n");
  if (industry && close.length) {
    return lang === "id"
      ? `Proyek konsep yang paling dekat dengan ${industry.name.id}:\n\n${lines}\n\nSemuanya produk live untuk bisnis fiktif, bukan karya klien. [Lihat semua karya](/work).`
      : `The concept projects closest to ${industry.name.en}:\n\n${lines}\n\nEach is a live product for a fictional business, not client work. [See all the work](/work).`;
  }
  return lang === "id"
    ? `${site.name} studio baru, jadi alih-alih karya klien kami menampilkan proyek konsep: produk live untuk bisnis fiktif seperti milik Anda. Beberapa di antaranya:\n\n${lines}\n\n[Lihat semua karya](/work).`
    : `${site.name} is a new studio, so instead of client work we show concept projects: live products built for fictional businesses like yours. A few of them:\n\n${lines}\n\n[See all the work](/work).`;
}

function teamAnswer(lang: Lang): string {
  const names = founders.map((founder) => `**${founder.name}** (${founder.focus.toLowerCase()})`).join(lang === "id" ? " dan " : " and ");
  return lang === "id"
    ? `${site.name} adalah studio dua orang yang berbasis di ${siteText.id.base}. Tidak ada account manager: Anda bicara langsung dengan yang mengerjakan. Di tim: ${names}. [Tentang kami](/#about).`
    : `${site.name} is a two-person studio based in ${site.base}. There are no account managers: you talk directly to the people doing the work. On the team: ${names}. [More about us](/#about).`;
}

function visionAnswer(lang: Lang): string {
  const t = visionFor(lang);
  const mission = t.mission.map((item) => `- **${item.title}**: ${item.text}`).join("\n");
  return `**${t.visionLabel}**: ${t.vision}\n\n**${t.missionLabel}**:\n\n${mission}\n\n${lang === "id" ? "[Tentang kami](/#about)" : "[More about us](/#about)"}.`;
}

function ownershipAnswer(lang: Lang): string {
  return lang === "id"
    ? `Semuanya jadi milik Anda. Domain, hosting, dan data dibuka atas nama Anda sejak hari pertama; kode sumber dan desain menjadi hak Anda sepenuhnya saat pelunasan, dan setelah itu tidak ada yang kami tahan. Rinciannya ada di [Syarat layanan](/terms).`
    : `It all becomes yours. Domain, hosting and data are opened in your name from day one; the source code and design are yours in full with the final payment, and after that there is nothing you need our permission for. The details are in the [Terms of service](/terms).`;
}

function extrasAnswer(lang: Lang): string {
  return lang === "id"
    ? `Di luar harga paket hanya ada biaya pihak ketiga, dan Anda melihatnya sebelum setuju: nama domain, hosting berbayar jika dibutuhkan, biaya WhatsApp Business Platform, dan pemakaian AI untuk chatbot. Semuanya ditagih sesuai harga aslinya, tanpa markup. Harga AI Content sudah termasuk biaya AI-nya.`
    : `The only costs outside a package are third-party ones, and you see them before you commit: a domain name, paid hosting if needed, WhatsApp Business Platform charges and AI usage for chatbots. All are billed at cost with no markup. AI Content prices already include the AI cost.`;
}

function changesAnswer(lang: Lang, money: Money, service?: Service): string {
  if (service?.billing === "unit") {
    return lang === "id"
      ? `Setiap video dan postingan **AI Content** termasuk **1 putaran revisi**: Anda melihat hasilnya, mengirim catatan sekali, lalu kami rapikan. Naskahnya disepakati sebelum video dibuat, jadi revisi biasanya soal potongan, teks, atau musik. Proyek website, chatbot AI, data analytics & dashboard, dan workflow optimization mendapat ${REVISIONS.included} putaran. [Lihat detail AI Content](/services/${service.slug}).`
      : `Every **AI Content** video and post includes **1 revision round**: you see the result, send your notes once, and we tidy it up. The script is agreed before the video is made, so revisions are usually about cuts, text or music. Website, AI chatbot, data analytics & dashboard and workflow optimization projects get ${REVISIONS.included} rounds. [See AI Content in detail](/services/${service.slug}).`;
  }
  if (service?.billing === "project") {
    return lang === "id"
      ? `Proyek **${service.shortName.toLowerCase()}** termasuk **${REVISIONS.included} putaran revisi**, dijamin; putaran tambahan ${money(REVISIONS.extra)}. Error dari pekerjaan kami diperbaiki gratis **${FIX_DAYS} hari** setelah launch, dan itu tidak memotong jatah revisi. ${serviceLink(lang, service)}.`
      : `A **${service.shortName.toLowerCase()}** project includes **${REVISIONS.included} revision rounds**, guaranteed; an extra round is ${money(REVISIONS.extra)}. Errors in our work are fixed free for **${FIX_DAYS} days** after launch, and that never counts against your revisions. ${serviceLink(lang, service)}.`;
  }
  return lang === "id"
    ? `Setiap proyek website, chatbot AI, data analytics & dashboard, dan workflow optimization termasuk **${REVISIONS.included} putaran revisi**, dijamin; putaran tambahan ${money(REVISIONS.extra)}. AI Content mendapat 1 putaran per video atau postingan. Error dari pekerjaan kami diperbaiki gratis **${FIX_DAYS} hari** setelah launch, dan itu tidak memotong jatah revisi. Sesudahnya, perubahan ditangani lewat [perawatan](/services/care-plans): per perubahan, bulanan, atau setahun.`
    : `Every website, AI chatbot, data analytics & dashboard and workflow optimization project includes **${REVISIONS.included} revision rounds**, guaranteed; an extra round is ${money(REVISIONS.extra)}. AI Content has 1 round per video or post. Errors in our work are fixed free for **${FIX_DAYS} days** after launch, and that never counts against your revisions. After that, changes go through [care](/services/care-plans): per change, monthly or yearly.`;
}

function techAnswer(lang: Lang): string {
  return lang === "id"
    ? `Website dibangun dengan Next.js dan TypeScript, bukan WordPress atau page builder, supaya cepat dan tidak perlu menambal plugin tiap bulan. Dashboard dan otomasi memakai Python dan tool open-source, jadi tidak ada biaya lisensi per pengguna.`
    : `Websites are built with Next.js and TypeScript rather than WordPress or a page builder, so they stay fast with no plugins to patch. Dashboards and automations use Python and open-source tools, so there are no per-user licence fees.`;
}

function locationAnswer(lang: Lang, onWhatsapp: boolean): string {
  return lang === "id"
    ? `Kami berbasis di ${siteText.id.base}. Untuk usaha di [Bekasi dan sekitarnya](/bekasi) atau [Cirebon dan sekitarnya](/cirebon), kita bisa bertemu langsung dengan janji. Dengan klien di kota lain kami bekerja remote: brief, pratinjau, revisi, sampai serah terima lewat WhatsApp, email, dan video call. Tidak ada kantor untuk kunjungan tanpa janji. Mau ngobrol dulu? ${capital(askHuman(lang, onWhatsapp))}.`
    : `We are based in ${site.base}. We meet businesses in and around [Bekasi](/bekasi) and [Cirebon](/cirebon) in person by appointment. With everyone else we work remotely: brief, preview, revisions and handover run over WhatsApp, email and video calls, in ${site.languages}. There is no walk-in office. Want to talk first? ${capital(askHuman(lang, onWhatsapp))}.`;
}

function capital(text: string): string {
  // "[tanya ...](url)" keeps its bracket; the first letter inside it is the one to raise.
  return text.replace(/^(\[?)(\p{L})/u, (_, bracket: string, letter: string) => bracket + letter.toUpperCase());
}

function discountAnswer(lang: Lang, money: Money): string {
  return lang === "id"
    ? `Diskonnya sudah ada di harganya: angka yang dicoret adalah harga normal, dan harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama, misalnya Foundation ~~${money(regularOf(BUNDLES[0]!.price))}~~ **${money(launchOf(BUNDLES[0]!.price))}**. Di luar itu tidak ada potongan lain, tetapi scope bisa disesuaikan: tulis anggaran Anda di ${briefLink(lang).replace("isi brief singkat", "brief")}.`
    : `The discount is already in the price: the crossed-out figure is the regular price, and the launch price is held for our first ${LAUNCH_CLIENTS} clients, for example Foundation ~~${money(regularOf(BUNDLES[0]!.price))}~~ **${money(launchOf(BUNDLES[0]!.price))}**. There is no further discount, but scope is flexible: put your budget in ${briefLink(lang).replace("send a short brief", "the brief")}.`;
}

/** "Website + Data analytics & dashboard + Chatbot AI", in the order of the price list. */
function serviceNames(lang: Lang, ids: readonly SingleId[]): string {
  const t = pricingFor(lang);
  return ids.map((id) => t.single[id]).join(" + ");
}

function bundleLine(lang: Lang, money: Money, bundle: Bundle, join = ": "): string {
  const t = pricingFor(lang);
  return `**${t.bundles[bundle.id].name}** (${serviceNames(lang, bundle.services)})${join}~~${money(regularOf(bundle.price))}~~ **${money(launchOf(bundle.price))}**`;
}

/** Service names inside a sentence: lower case, with "AI" left alone. */
function inSentence(names: string): string {
  return names.toLowerCase().replace(/\bai\b/g, "AI");
}

/** Advice for a named kind of business, or the general rule of thumb. It is our suggestion, never a count of what others bought. */
function recommendAnswer(lang: Lang, money: Money, onWhatsapp: boolean, industry?: Industry): string {
  if (industry) {
    const bundle = getBundle(industry.bundle)!;
    const t = pricingFor(lang);
    const demos = conceptWorkFor(lang)
      .filter((item) => industry.work.includes(item.slug))
      .sort((a, b) => industry.work.indexOf(a.slug) - industry.work.indexOf(b.slug))
      .slice(0, 2)
      .map((item) => `[${item.title}](${demoLink(item.live, lang)})`)
      .join(lang === "id" ? " dan " : " and ");
    const smaller = BUNDLES[BUNDLES.indexOf(bundle) - 1];
    const lighter = smaller
      ? lang === "id"
        ? ` Mau mulai lebih ringan? **${t.bundles[smaller.id].name}** ${money(launchOf(smaller.price))} (${serviceNames(lang, smaller.services)}) juga bisa, dan sisanya ditambah belakangan.`
        : ` Prefer to start smaller? **${t.bundles[smaller.id].name}** at ${money(launchOf(smaller.price))} (${serviceNames(lang, smaller.services)}) works too, and the rest can be added later.`
      : "";
    return lang === "id"
      ? `Untuk ${industry.name.id}, titik mulai yang masuk akal adalah ${bundleLine(lang, money, bundle, ", ")}. Alasannya: ${industry.why.id}.${lighter}\n\nContoh yang paling dekat: ${demos}. Hitung kombinasi Anda di [penyusun paket](/build?bundle=${bundle.id}), atau ${askHuman(lang, onWhatsapp)}.`
      : `For ${industry.name.en}, a sensible place to start is ${bundleLine(lang, money, bundle, ", ")}. Here is why: ${industry.why.en}.${lighter}\n\nThe closest examples: ${demos}. Work out your own mix in [the package builder](/build?bundle=${bundle.id}), or ${askHuman(lang, onWhatsapp)}.`;
  }
  return lang === "id"
    ? `Patokan singkat: **Foundation** (website + data analytics & dashboard) untuk mulai punya rumah sendiri di internet, **Pillar** menambah chatbot AI yang menjawab pelanggan 24 jam (ini yang kami rekomendasikan untuk kebanyakan bisnis), dan **Keystone** menambah workflow optimization supaya pekerjaan rutin juga berjalan sendiri. Butuh satu hal saja? Layanan satuan bisa. Sebutkan jenis bisnis Anda supaya sarannya lebih pas, atau coba [penyusun paket](/build).`
    : `A quick rule: **Foundation** (website + data analytics & dashboard) to get your own home online, **Pillar** adds an AI chatbot that answers customers around the clock (the one we recommend for most businesses), and **Keystone** adds workflow optimization, so the routine work runs by itself too. Need just one thing? Single services work as well. Tell me what kind of business you run for sharper advice, or try [the package builder](/build).`;
}

/** Which packages and single services a question names. */
function mentioned(tokens: string[]): { bundles: Bundle[]; singles: SingleId[] } {
  const bundles = BUNDLES.filter((bundle) => tokens.includes(bundle.id));
  const singles = SINGLE_IDS.filter((id) => tokens.some((token) => SERVICE_WORDS[id]!.includes(token) && (!WEAK_WORDS.has(token) || token === "web" || token === "site")));
  return { bundles, singles };
}

/**
 * "Foundation plus a chatbot or Pillar, which is cheaper?" and "what do a website and a chatbot cost
 * together?": the sums come from the price list, the same way the package builder does them.
 */
function compareAnswer(lang: Lang, money: Money, bundles: Bundle[], singles: SingleId[]): string | null {
  const t = pricingFor(lang);
  const base = bundles[0];
  const extras = base ? singles.filter((id) => !base.services.includes(id)) : singles;
  const wanted = SINGLE_IDS.filter((id) => base?.services.includes(id) || extras.includes(id));

  // Two packages side by side, with nothing added to the smaller one.
  if (base && bundles.length > 1 && extras.length === 0) {
    const top = bundles[bundles.length - 1]!;
    const adds = top.services.filter((id) => !base.services.includes(id));
    const gap = top.price[money.currency].launch - base.price[money.currency].launch;
    const alone = adds.reduce((total, id) => total + SINGLE[id][money.currency].launch, 0);
    return lang === "id"
      ? `${bundles.map((bundle) => `- ${bundleLine(lang, money, bundle)}`).join("\n")}\n\n**${t.bundles[top.id].name}** berisi semua isi ${t.bundles[base.id].name} ditambah ${inSentence(serviceNames(lang, adds))}. Selisihnya ${money.sum(gap)}, lebih murah daripada membeli tambahannya satuan (${money.sum(alone)}). [Bandingkan di penyusun paket](/build?bundle=${top.id}).`
      : `${bundles.map((bundle) => `- ${bundleLine(lang, money, bundle)}`).join("\n")}\n\n**${t.bundles[top.id].name}** holds everything in ${t.bundles[base.id].name} plus ${inSentence(serviceNames(lang, adds))}. The gap is ${money.sum(gap)}, less than buying those on their own (${money.sum(alone)}). [Compare them in the package builder](/build?bundle=${top.id}).`;
  }

  // One package and nothing beside it is a question about that package, not a sum.
  if (wanted.length < 2 || (base && extras.length === 0)) return null;
  const picked = normalizeChoice(base, extras);
  const asAsked = onceLaunch(picked, money.currency);
  const best = cheapestFor(picked);
  const bestPrice = onceLaunch(best, money.currency);
  const offer = betterOffer(best, money.currency);
  const link = `/build?${best.bundle ? `bundle=${best.bundle}` : ""}${best.bundle && best.services.length ? "&" : ""}${best.services.length ? `services=${best.services.join(",")}` : ""}`;
  const asked = base ? `${t.bundles[base.id].name} (${money(launchOf(base.price))}) + ${extras.map((id) => `${t.single[id]} (${money(launchOf(SINGLE[id]))})`).join(" + ")}` : extras.map((id) => `${t.single[id]} (${money(launchOf(SINGLE[id]))})`).join(" + ");

  // A package holds exactly these services, for less than the pieces or for the same.
  if (best.bundle && best.bundle !== base?.id) {
    const pack = getBundle(best.bundle)!;
    const rest = best.services.length ? (lang === "id" ? ` ditambah ${serviceNames(lang, best.services)}` : ` plus ${serviceNames(lang, best.services)}`) : "";
    if (bestPrice < asAsked) {
      return lang === "id"
        ? `**${t.bundles[pack.id].name}**${rest} lebih murah. ${asked} jadinya ${money.sum(asAsked)}, sedangkan ${t.bundles[pack.id].name}${rest} berisi layanan yang sama (${serviceNames(lang, wanted)}) seharga **${money.sum(bestPrice)}**, hemat ${money.sum(asAsked - bestPrice)}. [Penyusun paket](${link}) selalu menghitung kombinasi termurah secara otomatis.`
        : `**${t.bundles[pack.id].name}**${rest} is cheaper. ${asked} comes to ${money.sum(asAsked)}, while ${t.bundles[pack.id].name}${rest} holds the same services (${serviceNames(lang, wanted)}) for **${money.sum(bestPrice)}**, a saving of ${money.sum(asAsked - bestPrice)}. [The package builder](${link}) always works out the cheapest mix by itself.`;
    }
    // The same services at the same price: sold under the one name.
    return lang === "id"
      ? `Isinya sama dan harganya sama. ${asked} jadinya ${money.sum(asAsked)}, dan **${t.bundles[pack.id].name}**${rest} berisi layanan yang sama (${serviceNames(lang, wanted)}) seharga **${money.sum(bestPrice)}**. Kami menjualnya sebagai ${t.bundles[pack.id].name}: satu paket, satu blueprint. [Buka di penyusun paket](${link}).`
      : `They hold the same and cost the same. ${asked} comes to ${money.sum(asAsked)}, and **${t.bundles[pack.id].name}**${rest} holds the same services (${serviceNames(lang, wanted)}) for **${money.sum(bestPrice)}**. We sell it as ${t.bundles[pack.id].name}: one package, one blueprint. [Open it in the package builder](${link}).`;
  }

  // The pieces are the cheapest way; a package that adds more for little is worth a line.
  const step = offer
    ? lang === "id"
      ? ` Untuk pertimbangan: **${t.bundles[offer.bundle].name}** menambah ${inSentence(serviceNames(lang, offer.adds))} ${offer.extra > 0 ? `dengan selisih ${money.sum(offer.extra)}` : `dan justru lebih murah ${money.sum(-offer.extra)}`} (harga satuannya ${money.sum(offer.worth)}).`
      : ` Worth knowing: **${t.bundles[offer.bundle].name}** adds ${inSentence(serviceNames(lang, offer.adds))} ${offer.extra > 0 ? `for ${money.sum(offer.extra)} more` : `and still costs ${money.sum(-offer.extra)} less`} (${money.sum(offer.worth)} on its own).`
    : "";
  return lang === "id"
    ? `${asked} jadinya **${money.sum(bestPrice)}**, sekali bayar, dengan harga launching.${step} Angka pastinya dikunci di blueprint. [Buka hitungan ini di penyusun paket](${link}).`
    : `${asked} comes to **${money.sum(bestPrice)}**, paid once, at launch prices.${step} The exact figure is fixed in your blueprint. [Open this sum in the package builder](${link}).`;
}

function normalizeChoice(base: Bundle | undefined, extras: SingleId[]) {
  return { ...EMPTY_SELECTION, bundle: base?.id ?? null, services: extras };
}

function identityAnswer(lang: Lang): string {
  return lang === "id"
    ? `Saya Quartermaster, asisten otomatis di situs ${site.name}. Saya menjawab dari informasi yang tertulis di situs ini, dan akan bilang kalau tidak tahu. Untuk bicara dengan manusia: ${briefLink(lang)}.`
    : `I am the Quartermaster, the automated assistant on ${site.name}'s site. I answer from what is written on this site and say so when I do not know. To talk to a human, ${briefLink(lang)}.`;
}

function greetingAnswer(lang: Lang, person?: Person): string {
  const first = person ? firstNameOf(person.name) : "";
  if (person?.role === "admin") {
    return lang === "id"
      ? `Halo, ${first}! Dashboard ada di [/admin](/admin)${person.newBriefs ? `, dan ada ${person.newBriefs} brief baru yang menunggu di [halaman brief](/admin/briefs)` : ""}. Ada yang bisa saya bantu?`
      : `Hello, ${first}! The dashboard is at [/admin](/admin)${person.newBriefs ? `, and ${person.newBriefs} new briefs are waiting on [the briefs page](/admin/briefs)` : ""}. What can I do for you?`;
  }
  const hello = first ? (lang === "id" ? `Halo, ${first}!` : `Hello, ${first}!`) : lang === "id" ? "Halo!" : "Hello!";
  return lang === "id"
    ? `${hello} Saya Quartermaster, asisten ${site.name}. Tanya saja soal layanan, paket, atau lama pengerjaan${person?.briefs.length ? ", atau status brief Anda" : ""}. Misalnya: "apa isi paket website?"`
    : `${hello} I am the Quartermaster, ${site.name}'s assistant. Ask me about services, packages or timelines${person?.briefs.length ? ", or the status of your brief" : ""}. For example: "what is in a website package?"`;
}

/** What a signed-in client gets when they ask about their own brief. */
function briefStatusAnswer(lang: Lang, person: Person): string {
  if (person.role === "admin") {
    return lang === "id"
      ? `${person.newBriefs ? `Ada ${person.newBriefs} brief baru yang menunggu` : "Tidak ada brief baru yang menunggu"} di [halaman brief](/admin/briefs).`
      : `${person.newBriefs ? `${person.newBriefs} new briefs are waiting` : "No new briefs are waiting"} on [the briefs page](/admin/briefs).`;
  }
  if (!person.briefs.length) {
    return lang === "id"
      ? `Belum ada brief dengan email akun Anda. Kalau mau, ${briefLink(lang)}, nama Anda sudah terisi otomatis.`
      : `There is no brief under your account's email yet. If you like, ${briefLink(lang)}, your name is already filled in.`;
  }
  const lines = person.briefs.slice(0, 3).map((brief) => (lang === "id" ? `- **${brief.business || "Brief"}** (${brief.at.slice(0, 10)}): ${statusWord(brief.status, "id")}` : `- **${brief.business || "Brief"}** (${brief.at.slice(0, 10)}): ${statusWord(brief.status, "en")}`));
  return lang === "id"
    ? `Brief Anda:\n${lines.join("\n")}\nFounder membalas lewat email. Detailnya ada di [halaman akun Anda](/account).`
    : `Your briefs:\n${lines.join("\n")}\nA founder replies by email. The details are on [your account page](/account).`;
}

function thanksAnswer(lang: Lang): string {
  return lang === "id" ? `Sama-sama. Kalau sudah siap, ${briefLink(lang)} dan kami balas dengan penawaran tetap.` : `You are welcome. When you are ready, ${briefLink(lang)} and we will reply with a fixed quote.`;
}

function unknownAnswer(lang: Lang, onWhatsapp = false): string {
  return lang === "id"
    ? `Saya tidak punya informasi itu, dan saya tidak mau mengarang. Yang bisa saya jawab: layanan, paket, harga, lama pengerjaan, cara pembayaran, dan contoh karya. Untuk hal lain, ${askHuman(lang, onWhatsapp)}, atau ${briefLink(lang)}.`
    : `I do not have that written down, and I would rather not guess. I can answer on services, packages, prices, timelines, payment and past work. For anything else, ${askHuman(lang, onWhatsapp)}, or ${briefLink(lang)}.`;
}

/* ---------- entry point ---------- */

export type QuickAnswer = { reply: string; topic: string; lang: Lang };

export type QuickOptions = {
  /** The language of the page the chat sits on, for a message that shows none of its own ("website?"). */
  pageLang?: Lang;
  /** The conversation is on WhatsApp already, so nobody is sent there. */
  onWhatsapp?: boolean;
  /** The currency the visitor is known to want, when there is one (see currencyFor). */
  currency?: Currency;
};

/** The language to answer in: that of the question, else of what the visitor wrote before, else of the page. */
function languageOf(question: string, earlier: string[], pageLang?: Lang): Lang {
  const own = languageSign(question);
  if (own) return own;
  for (let i = earlier.length - 1; i >= 0; i -= 1) {
    const before = languageSign(earlier[i]!);
    if (before) return before;
  }
  return pageLang ?? "en";
}

function packageAnswer(lang: Lang, money: Money, bundle: Bundle): string {
  const t = pricingFor(lang);
  return lang === "id"
    ? `${bundleLine(lang, money, bundle)}, sekali bayar. ${t.bundles[bundle.id].tagline} Termasuk ${REVISIONS.included} putaran revisi, perbaikan gratis ${FIX_DAYS} hari setelah launch, dan perawatan bulan pertama gratis. ${priceNote(lang).replace("(/build)", `(/build?bundle=${bundle.id})`)}`
    : `${bundleLine(lang, money, bundle)}, paid once. ${t.bundles[bundle.id].tagline} It includes ${REVISIONS.included} revision rounds, ${FIX_DAYS} days of free fixes after launch and the first month of care. ${priceNote(lang).replace("(/build)", `(/build?bundle=${bundle.id})`)}`;
}

/**
 * @param question the visitor's latest message
 * @param earlier  the visitor's previous messages, oldest first (used to resolve "how much is it?")
 */
export function quickAnswer(question: string, earlier: string[] = [], person?: Person, options: QuickOptions = {}): QuickAnswer {
  const lang = languageOf(question, earlier, options.pageLang);
  const onWhatsapp = Boolean(options.onWhatsapp);
  const tokens = tokenize(question);
  const topics = detectTopics(tokens);
  const raw = question.toLowerCase();
  const currency = currencyFor(question, lang, options.currency);
  const money: Money = Object.assign((amount: Amount) => formatMoney(amount[currency], currency, lang), { currency, sum: (value: number) => formatMoney(value, currency, lang) });
  // Sentences from the price list hold {perChange} or {extraRound}; they are filled in the answer's currency.
  const done = (topic: string, reply: string): QuickAnswer => ({ reply: fillAmounts(reply, currency, lang), topic, lang });
  /** The same service, with its words in the language of the answer. */
  const inLang = (found?: Service) => (found ? (getServiceFor(lang, found.slug) ?? found) : undefined);

  if (tokens.length === 0) return done("unknown", unknownAnswer(lang, onWhatsapp));
  // "What is the status of my brief?" from someone who is signed in: their own briefs come before any topic.
  if (person && /\b(briefs?|status|penawaran|quotes?)\b/i.test(question) && /\b(saya|aku|gw|gue|my|mine|kami|baru|new|masuk|menunggu|waiting)\b/i.test(question)) {
    return done("brief_status", briefStatusAnswer(lang, person));
  }

  let service = inLang(detectService(question));

  // "Can I WhatsApp you?" is a contact question, not a chatbot enquiry.
  const onlyWhatsapp = service?.slug === "ai-chatbots" && tokens.every((token) => !SERVICE_WORDS["ai-chatbots"]!.includes(token) || token === "whatsapp" || token === "wa");
  if (onlyWhatsapp && topics.has("contact")) service = undefined;

  // "Can I talk to a person?" asks for a human, not whether this is one.
  if (/\b(bicara|ngobrol|ngomong|telepon|telpon|hubungi|talk|speak|call|chat)\b.*\b(orang(nya)?|manusia|founder|admin|pemilik(nya)?|human|person|someone|somebody|owner)\b/.test(raw)) {
    return done("contact", contactAnswer(lang));
  }

  // "are you a bot / a real person?"
  if (/\bare you (a |an )?(bot|robot|ai|human|real)|\b(kamu|anda|ini) (bot|robot|ai|manusia|orang)\b/.test(raw) || /who are you|siapa kamu|kamu siapa/.test(raw)) {
    return done("identity", identityAnswer(lang));
  }

  // "Apa visi misinya?" is about the studio, but "AI vision" is about a model that reads pictures.
  if (topics.has("vision") && !/\b(ai|computer) vision\b|\bvision (ai|models?)\b/.test(raw)) return done("vision", visionAnswer(lang));

  // "Berapa lama?" and "how long?" are about time even though "berapa" also signals price.
  if (topics.has("time") && /how (long|fast|soon)|berapa (lama|hari|minggu)|kapan/.test(raw)) topics.delete("price");

  const named = mentioned(tokens);
  const industry = detectIndustry(question);
  const comparing = topics.has("compare") || /murah(an)? mana|mana (yang )?(lebih )?(murah|hemat|bagus|baik)|lebih (murah|hemat)|which (one )?is (cheaper|better)/.test(raw);
  const adding = /\+|\b(plus|ditambah|tambah|sekalian|together|both|sekaligus)\b/.test(raw);
  const wanting = /\b(butuh|perlu|mau|ingin|pengen|pengin|need|want|looking for)\b/.test(raw);

  // "Foundation plus a chatbot or Pillar?", "what do a website and a chatbot cost?": sums from the price list.
  const asksSum = comparing || adding || wanting || topics.has("price");
  if (named.bundles.length >= 2 || ((named.bundles.length === 1 || named.singles.length >= 2) && asksSum && !topics.has("time"))) {
    const reply = compareAnswer(lang, money, named.bundles, named.singles);
    if (reply) return done("compare", reply);
  }

  // A short question with no subject of its own ("how much is it?") is about what came before.
  const followUp = topics.has("price") || topics.has("time") || topics.has("extras") || topics.has("changes");
  const elliptical = tokens.length <= 6 && !industry && named.bundles.length === 0;
  if (!service && followUp && elliptical && !topics.has("services")) {
    for (let i = earlier.length - 1; i >= 0 && !service; i -= 1) service = inLang(detectService(earlier[i]!));
    // A bare "how much?" with no earlier subject falls through to the general answers.
  }

  // "How many revisions does a video get?" is about revisions, even though "berapa" also signals price.
  if (tokens.some((token) => ["revisi", "revision", "revisions", "revise", "revised"].includes(token))) return done("changes", changesAnswer(lang, money, service));

  if (topics.has("discount") && !comparing) return done("discount", discountAnswer(lang, money));

  // "Which package should I pick?" and "I run a laundry" ask for advice, even though "package" also signals price.
  const asksAdvice = topics.has("recommend") || /paket (apa|mana)|ambil (paket|yang mana)|(which|what) (package|plan|bundle)/.test(raw);
  const tellsBusiness = Boolean(industry) && /\b(punya|usaha|bisnis|buka|jualan|owner|pemilik|i (run|own|have)|we (run|own|have|are)|my|our)\b/.test(raw);
  if (asksAdvice && (industry || !service) && !topics.has("time")) return done("recommend", recommendAnswer(lang, money, onWhatsapp, industry));
  if (tellsBusiness && !service && !topics.has("price") && !topics.has("time") && !topics.has("work")) return done("recommend", recommendAnswer(lang, money, onWhatsapp, industry));

  if (service) {
    if (topics.has("price")) return done(`price:${service.slug}`, servicePricing(lang, service, money));
    if (topics.has("time")) return done(`time:${service.slug}`, serviceTimeline(lang, service));
    if (topics.has("contact") && !topics.has("services")) return done("contact", contactAnswer(lang));
    return done(`service:${service.slug}`, serviceOverview(lang, service, money));
  }

  if (topics.has("payment")) return done("payment", paymentAnswer(lang));
  if (named.bundles.length === 1 && !topics.has("time")) return done(`package:${named.bundles[0]!.id}`, packageAnswer(lang, money, named.bundles[0]!));
  if (topics.has("price")) return done("price", allPricing(lang, money));
  if (topics.has("time")) return done("time", allTimelines(lang));
  if (topics.has("ownership")) return done("ownership", ownershipAnswer(lang));
  if (topics.has("extras")) return done("extras", extrasAnswer(lang));
  if (topics.has("changes")) return done("changes", changesAnswer(lang, money));
  if (topics.has("work")) return done("work", workAnswer(lang, industry));
  if (topics.has("process") || /how (does|do) (it|this|you) work|cara kerja/.test(raw)) return done("process", processAnswer(lang));
  if (topics.has("contact")) return done("contact", contactAnswer(lang));
  if (topics.has("tech")) return done("tech", techAnswer(lang));
  if (topics.has("location") || /\bdi ?mana\b/.test(raw)) return done("location", locationAnswer(lang, onWhatsapp));
  if (topics.has("team")) return done("team", teamAnswer(lang));
  if (topics.has("language")) return done("location", locationAnswer(lang, onWhatsapp));
  if (topics.has("recommend") || industry) return done("recommend", recommendAnswer(lang, money, onWhatsapp, industry));
  if (topics.has("services") || /what (do|can) you (do|build|make)|bisa (apa|bikin)/.test(raw)) return done("services", servicesOverview(lang));
  if (topics.has("identity")) return done("identity", identityAnswer(lang));
  if (topics.has("thanks")) return done("thanks", thanksAnswer(lang));
  if (topics.has("greeting")) return done("greeting", greetingAnswer(lang, person));

  return done("unknown", unknownAnswer(lang, onWhatsapp));
}
