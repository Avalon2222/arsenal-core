/**
 * Quick-answers mode: replies composed straight from the site content, with no language model.
 * It runs when no API key is configured or every model is busy, so the assistant never goes dark.
 * It only says what is written down in content/, and says so when a question is outside it.
 */
import { getService, projectServices, services } from "../../content/services.ts";
import type { Service } from "../../content/services.ts";
import { BUNDLES, CARE, currencyOf, fillAmounts, FIX_DAYS, formatMoney, LAUNCH_CLIENTS, launchOf, NOTHING, pricingFor, regularOf, REVISIONS, SINGLE, VIDEO } from "../../content/pricing.ts";
import type { Amount, Currency, SingleId } from "../../content/pricing.ts";
import { processSteps } from "../../content/process.ts";
import { contactChannels, site, siteText } from "../../content/site.ts";
import { firstNameOf, statusWord } from "./person.ts";
import type { Person } from "./person.ts";
import { founders } from "../../content/team.ts";
import { conceptWorkFor } from "../../content/work.ts";

export type Lang = "en" | "id";

const ID_WORDS = new Set(
  "apa apakah berapa bisa gimana bagaimana saya aku gue gw kami kita harga biaya yang dan untuk buat bikin mau ada gak nggak tidak dong kak halo hai kapan siapa dimana layanan jasa paket bayar kalau dengan tolong minta butuh ingin pengen cara proses contoh perawatan bulanan otomasi situs toko usaha bisnis terima kasih makasih selamat pagi siang sore malam lama dulu juga atau dari ini itu sudah belum boleh kenapa mengapa punya nomor hubungi kontak tim kalian anda".split(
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
    "dashboard", "dashboards", "dasbor", "chart", "charts", "grafik", "excel", "sheets", "spreadsheet", "spreadsheets", "analytics", "kpi", "visualization", "visualisasi", "data", "sales", "penjualan", "stok", "stock",
  ],
  automation: [
    "automation", "automations", "automate", "automated", "automating", "workflow", "workflows", "otomasi", "otomatis", "otomatisasi", "invoice", "invoices", "recap", "rekap", "report", "reports", "laporan", "script", "scripts", "integration", "integrations", "integrasi",
  ],
  "promo-videos": [
    "video", "videos", "reels", "reel", "tiktok", "instagram", "ig", "konten", "content", "promo", "iklan", "short", "shorts", "editing", "editor",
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
  team: ["who", "team", "founder", "founders", "people", "company", "studio", "siapa", "tim", "pendiri", "kalian", "adam", "alfarez", "owner", "behind"],
  ownership: ["own", "owns", "ownership", "source", "lock", "milik", "kepemilikan", "rights", "copyright"],
  extras: ["hidden", "additional", "extra", "tambahan", "included", "include", "includes", "termasuk"],
  changes: ["revision", "revisions", "revisi", "changes", "change", "ubah", "perubahan", "guarantee", "warranty", "garansi", "bug", "bugs", "fix", "fixes", "jaminan"],
  tech: ["stack", "tech", "technology", "technologies", "framework", "wordpress", "nextjs", "python", "react", "teknologi", "wix", "shopify", "webflow"],
  location: ["where", "based", "located", "location", "office", "remote", "country", "city", "lokasi", "dimana", "kantor", "alamat", "address"],
  language: ["language", "languages", "english", "indonesian", "inggris", "bilingual"],
  discount: ["discount", "discounts", "diskon", "nego", "negotiate", "cheaper", "kurang", "potongan"],
  recommend: ["recommend", "recommendation", "suggest", "which", "best", "cocok", "rekomendasi", "saran", "pilih", "choose", "right"],
  identity: ["human", "robot", "real", "manusia", "orang"],
  services: ["services", "service", "offer", "offers", "offering", "layanan", "jasa", "provide", "sell"],
  greeting: ["hi", "hello", "hey", "halo", "hai", "hallo", "pagi", "siang", "sore", "malam", "assalamualaikum", "yo"],
  thanks: ["thanks", "thank", "thx", "makasih", "terima", "appreciate", "nuhun"],
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/next\.js/g, "nextjs")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
}

export function detectLang(text: string): Lang {
  const hits = tokenize(text).filter((word) => ID_WORDS.has(word)).length;
  return hits >= 1 ? "id" : "en";
}

/** Words that hint at a service but appear in plenty of unrelated questions. They count for less. */
const WEAK_WORDS = new Set(["web", "site", "sites", "shop", "store", "toko", "data", "sales", "stock", "stok", "penjualan", "support", "update", "updates", "monthly", "ai", "report", "reports", "laporan"]);

function score(tokens: string[], words: string[]): number {
  let total = 0;
  for (const token of tokens) if (words.includes(token)) total += WEAK_WORDS.has(token) ? 0.5 : 1;
  return total;
}

export function detectService(text: string): Service | undefined {
  const tokens = tokenize(text);
  let best: { slug: string; hits: number } | undefined;
  for (const [slug, words] of Object.entries(SERVICE_WORDS)) {
    const hits = score(tokens, words);
    if (hits > 0 && (!best || hits > best.hits)) best = { slug, hits };
  }
  return best ? getService(best.slug) : undefined;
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

type Money = (amount: Amount) => string;

function periodWord(period: "once" | "month" | "year", lang: Lang): string {
  const t = pricingFor(lang);
  return period === "month" ? t.perMonth : period === "year" ? t.perYear : t.once;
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
    .replace(/\s+\./g, ".") + (service.billing === "monthly" ? `\n\n${t.firstMonthFree}` : "");
}

/** The published prices are launch prices for the first clients; the blueprint fixes the final figure. */
function priceNote(lang: Lang): string {
  return lang === "id"
    ? `Angka yang dicoret adalah harga normal; harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama. Harga finalnya dikunci tertulis di blueprint sebelum pekerjaan dimulai. Susun kombinasi Anda sendiri di [penyusun paket](/build).`
    : `The crossed-out figure is the regular price; the launch price is held for our first ${LAUNCH_CLIENTS} clients. The final price is fixed in writing in your blueprint before work starts. Put your own mix together in [the package builder](/build).`;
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
  const base = service.packages[0]!;
  const inBundles = BUNDLES.filter((bundle) => (bundle.services as string[]).includes(service.slug))
    .map((bundle) => `**${t.bundles[bundle.id].name}** (${money(launchOf(bundle.price))})`)
    .join(", ");
  return lang === "id"
    ? `**${service.name}** mulai dari ~~${money(regularOf(base.price!))}~~ **${money(launchOf(base.price!))}** untuk scope dasar (${base.name.toLowerCase()}, ${base.meta.replace("working days", "hari kerja").replace("weeks", "minggu")}). Termasuk ${REVISIONS.included} putaran revisi dan perbaikan gratis ${FIX_DAYS} hari. Upgrade seperti ${service.upgrades.slice(0, 2).join(" atau ").toLowerCase()} dihitung di blueprint. Juga termasuk dalam paket ${inBundles}.\n\n${priceNote(lang)}`
    : `**${service.name}** start from ~~${money(regularOf(base.price!))}~~ **${money(launchOf(base.price!))}** for the base scope (${base.name.toLowerCase()}, ${base.meta}). That includes ${REVISIONS.included} revision rounds and ${FIX_DAYS} days of free fixes. Upgrades such as ${service.upgrades.slice(0, 2).join(" or ").toLowerCase()} are priced in the blueprint. Also part of the ${inBundles} packages.\n\n${priceNote(lang)}`;
}

function serviceTimeline(lang: Lang, service: Service): string {
  if (service.billing === "monthly") {
    return lang === "id"
      ? `**${service.name}** berjalan bulanan. Waktu respons tergantung paket:\n\n${service.packages.map((pack) => `- **${pack.label}**: ${pack.meta}`).join("\n")}`
      : `**${service.name}** runs month to month. Response time depends on the plan:\n\n${service.packages.map((pack) => `- **${pack.label}**: ${pack.meta}`).join("\n")}`;
  }
  const lines = service.packages
    .map((pack) => `- **${pack.name}**: ${lang === "id" ? pack.meta.replace("working days", "hari kerja").replace("weeks", "minggu") : pack.meta}`)
    .join("\n");
  return lang === "id"
    ? `Waktu pengerjaan **${service.name}**, dihitung sejak blueprint disetujui:\n\n${lines}\n\nUpgrade menambah waktu, dan tanggal pastinya tertulis di blueprint.`
    : `Delivery times for **${service.name}**, counted from the day you approve the blueprint:\n\n${lines}\n\nUpgrades add time, and the exact date is written into your blueprint.`;
}

function allPricing(lang: Lang, money: Money): string {
  const t = pricingFor(lang);
  const bundles = BUNDLES.map((bundle) => `- **${t.bundles[bundle.id].name}** (${t.bundles[bundle.id].tagline.replace(/\.$/, "")}): ~~${money(regularOf(bundle.price))}~~ **${money(launchOf(bundle.price))}**`).join("\n");
  const singles = (Object.keys(SINGLE) as SingleId[]).map((id) => `${t.single[id]} ${money(launchOf(SINGLE[id]))}`).join(", ");
  return lang === "id"
    ? `Tiga paket, sekali bayar:\n\n${bundles}\n\nLayanan satuan mulai dari: ${singles}. Video promosi AI mulai ${money(launchOf(VIDEO.one.price))} per video. Perawatan tidak wajib: bulan pertama gratis, lalu ${money(CARE.payg.perChange)} per perubahan, ${money(CARE.monthly.price)} per bulan, atau ${money(CARE.yearly.price)} setahun. ${priceNote(lang)} [Semua harga](/pricing).`
    : `Three packages, paid once:\n\n${bundles}\n\nSingle services start from: ${singles}. AI promo videos from ${money(launchOf(VIDEO.one.price))} per video. Care is optional: the first month is free, then ${money(CARE.payg.perChange)} per change, ${money(CARE.monthly.price)} per month or ${money(CARE.yearly.price)} a year. ${priceNote(lang)} [All prices](/pricing).`;
}

function allTimelines(lang: Lang): string {
  const lines = projectServices.map((service) => `- **${service.shortName}**: ${service.packages[0]!.meta}`).join("\n");
  return lang === "id"
    ? `Untuk scope dasar tiap layanan:\n\n${lines.replace(/working days/g, "hari kerja").replace(/weeks/g, "minggu")}\n\nUpgrade menambah waktu. Dalam satu paket, layanan dikerjakan berdampingan, dan waktunya dihitung sejak blueprint disetujui.`
    : `For the base scope of each service:\n\n${lines}\n\nUpgrades add time. In a package the services are built side by side, and the clock starts when you approve the blueprint.`;
}

function servicesOverview(lang: Lang): string {
  const lines = services
    .map((service) => {
      return `- **[${service.name}](/services/${service.slug})**: ${lang === "id" ? service.summaryId : service.tagline}`;
    })
    .join("\n");
  return lang === "id"
    ? `${site.name} mengerjakan enam hal untuk semua jenis bisnis dan perusahaan:\n\n${lines}\n\nCeritakan kebutuhan Anda, nanti saya tunjukkan paket yang paling pas, atau susun sendiri di [penyusun paket](/build).`
    : `${site.name} does six things for every type of business and company:\n\n${lines}\n\nTell me what you need and I will point you to the package that fits, or put your own together in [the package builder](/build).`;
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

function workAnswer(lang: Lang): string {
  const items = conceptWorkFor(lang).slice(0, 4);
  const lines = items.map((item) => `- **[${item.title}](${item.live})** (${item.kind})`).join("\n");
  return lang === "id"
    ? `${site.name} studio baru, jadi alih-alih karya klien kami menampilkan proyek konsep: produk live untuk bisnis fiktif seperti milik Anda. Beberapa di antaranya:\n\n${lines}\n\n[Lihat semua karya](/work).`
    : `${site.name} is a new studio, so instead of client work we show concept projects: live products built for fictional businesses like yours. A few of them:\n\n${lines}\n\n[See all the work](/work).`;
}

function teamAnswer(lang: Lang): string {
  const names = founders.map((founder) => `**${founder.name}** (${founder.focus.toLowerCase()})`).join(lang === "id" ? " dan " : " and ");
  return lang === "id"
    ? `${site.name} adalah studio dua orang yang berbasis di ${site.base}. Tidak ada account manager: Anda bicara langsung dengan yang mengerjakan. Di tim: ${names}. [Tentang kami](/#about).`
    : `${site.name} is a two-person studio based in ${site.base}. There are no account managers: you talk directly to the people doing the work. On the team: ${names}. [More about us](/#about).`;
}

function ownershipAnswer(lang: Lang): string {
  return lang === "id"
    ? `Semuanya milik Anda. Domain, hosting, data, dan kode sumber terdaftar atas nama Anda sejak hari pertama, dan tidak ada yang ditahan setelah pelunasan.`
    : `You own all of it. Domain, hosting, data and source code are registered to you from day one, and after the final payment there is nothing you need our permission for.`;
}

function extrasAnswer(lang: Lang): string {
  return lang === "id"
    ? `Di luar harga paket hanya ada biaya pihak ketiga, dan Anda melihatnya sebelum setuju: nama domain, hosting berbayar jika dibutuhkan, biaya WhatsApp Business Platform, dan pemakaian AI untuk chatbot. Semuanya ditagih sesuai harga aslinya, tanpa markup. Harga video promosi AI sudah termasuk biaya AI-nya.`
    : `The only costs outside a package are third-party ones, and you see them before you commit: a domain name, paid hosting if needed, WhatsApp Business Platform charges and AI usage for chatbots. All are billed at cost with no markup. The price of an AI promo video already includes its AI cost.`;
}

function changesAnswer(lang: Lang, money: Money): string {
  return lang === "id"
    ? `Setiap proyek termasuk **${REVISIONS.included} putaran revisi**, dijamin; putaran tambahan ${money(REVISIONS.extra)}. Error dari pekerjaan kami diperbaiki gratis **${FIX_DAYS} hari** setelah launch, dan itu tidak memotong jatah revisi. Sesudahnya, perubahan ditangani lewat [perawatan](/services/care-plans): per perubahan, bulanan, atau setahun.`
    : `Every project includes **${REVISIONS.included} revision rounds**, guaranteed; an extra round is ${money(REVISIONS.extra)}. Errors in our work are fixed free for **${FIX_DAYS} days** after launch, and that never counts against your revisions. After that, changes go through [care](/services/care-plans): per change, monthly or yearly.`;
}

function techAnswer(lang: Lang): string {
  return lang === "id"
    ? `Website dibangun dengan Next.js dan TypeScript, bukan WordPress atau page builder, supaya cepat dan tidak perlu menambal plugin tiap bulan. Dashboard dan otomasi memakai Python dan tool open-source, jadi tidak ada biaya lisensi per pengguna.`
    : `Websites are built with Next.js and TypeScript rather than WordPress or a page builder, so they stay fast with no plugins to patch. Dashboards and automations use Python and open-source tools, so there are no per-user licence fees.`;
}

function locationAnswer(lang: Lang): string {
  return lang === "id"
    ? `Kami berbasis di ${site.base} dan bekerja remote dengan klien di mana saja, dalam Bahasa Indonesia maupun Inggris.`
    : `We are based in ${site.base} and work remotely with clients anywhere, in ${site.languages}.`;
}

function discountAnswer(lang: Lang, money: Money): string {
  return lang === "id"
    ? `Diskonnya sudah ada di harganya: angka yang dicoret adalah harga normal, dan harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama, misalnya Foundation ~~${money(regularOf(BUNDLES[0]!.price))}~~ **${money(launchOf(BUNDLES[0]!.price))}**. Di luar itu tidak ada potongan lain, tetapi scope bisa disesuaikan: tulis anggaran Anda di ${briefLink(lang).replace("isi brief singkat", "brief")}.`
    : `The discount is already in the price: the crossed-out figure is the regular price, and the launch price is held for our first ${LAUNCH_CLIENTS} clients, for example Foundation ~~${money(regularOf(BUNDLES[0]!.price))}~~ **${money(launchOf(BUNDLES[0]!.price))}**. There is no further discount, but scope is flexible: put your budget in ${briefLink(lang).replace("send a short brief", "the brief")}.`;
}

function recommendAnswer(lang: Lang): string {
  return lang === "id"
    ? `Patokan singkat: **Foundation** (website + dashboard) untuk mulai punya rumah sendiri di internet, **Pillar** menambah chatbot AI yang menjawab pelanggan 24 jam (ini yang kami sarankan), dan **Keystone** kalau pekerjaan rutin juga ingin berjalan sendiri. Butuh satu hal saja? Layanan satuan bisa. Ceritakan bisnis Anda, atau coba [penyusun paket](/build).`
    : `A quick rule: **Foundation** (website + dashboard) to get your own home online, **Pillar** adds an AI chatbot that answers customers around the clock (the one we suggest), and **Keystone** when the routine work should run by itself too. Need just one thing? Single services work as well. Tell me about your business, or try [the package builder](/build).`;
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

function unknownAnswer(lang: Lang): string {
  return lang === "id"
    ? `Saya tidak punya informasi itu, dan saya tidak mau mengarang. Yang bisa saya jawab: layanan, paket, lama pengerjaan, cara pembayaran, dan contoh karya. Untuk hal lain, ${briefLink(lang)} supaya dijawab langsung oleh founder.`
    : `I do not have that written down, and I would rather not guess. I can answer on services, packages, timelines, payment and past work. For anything else, ${briefLink(lang)} and a founder will answer directly.`;
}

/* ---------- entry point ---------- */

export type QuickAnswer = { reply: string; topic: string; lang: Lang };

/**
 * @param question the visitor's latest message
 * @param earlier  the visitor's previous messages, oldest first (used to resolve "how much is it?")
 * @param known    the currency they are known to want, when there is one (see currencyFor)
 */
export function quickAnswer(question: string, earlier: string[] = [], person?: Person, known?: Currency): QuickAnswer {
  const lang = detectLang(question);
  const currency = currencyFor(question, lang, known);
  const money: Money = (amount) => formatMoney(amount[currency], currency, lang);
  const tokens = tokenize(question);
  const topics = detectTopics(tokens);
  const raw = question.toLowerCase();
  const done = (topic: string, reply: string): QuickAnswer => ({ reply: fillAmounts(reply, currency, lang), topic, lang });

  if (tokens.length === 0) return done("unknown", unknownAnswer(lang));
  // "What is the status of my brief?" from someone who is signed in: their own briefs come before any topic.
  if (person && /\b(briefs?|status|penawaran|quotes?)\b/i.test(question) && /\b(saya|aku|gw|gue|my|mine|kami|baru|new|masuk|menunggu|waiting)\b/i.test(question)) {
    return done("brief_status", briefStatusAnswer(lang, person));
  }

  let service = detectService(question);

  // "Can I WhatsApp you?" is a contact question, not a chatbot enquiry.
  const onlyWhatsapp = service?.slug === "ai-chatbots" && tokens.every((token) => !SERVICE_WORDS["ai-chatbots"]!.includes(token) || token === "whatsapp" || token === "wa");
  if (onlyWhatsapp && topics.has("contact")) service = undefined;

  // "are you a bot / a real person?"
  if (/\bare you (a |an )?(bot|robot|ai|human|real)|\b(kamu|anda|ini) (bot|robot|ai|manusia|orang)\b/.test(raw) || /who are you|siapa kamu|kamu siapa/.test(raw)) {
    return done("identity", identityAnswer(lang));
  }

  // "Berapa lama?" and "how long?" are about time even though "berapa" also signals price.
  if (topics.has("time") && /how (long|fast|soon)|berapa (lama|hari|minggu)|kapan/.test(raw)) topics.delete("price");

  const followUp = topics.has("price") || topics.has("time") || topics.has("extras");
  if (!service && followUp && !topics.has("services")) {
    for (let i = earlier.length - 1; i >= 0 && !service; i -= 1) service = detectService(earlier[i]!);
    // A bare "how much?" with no earlier subject falls through to the general answers.
  }

  if (topics.has("discount")) return done("discount", discountAnswer(lang, money));
  // "Which package should I pick?" asks for advice, even though "package" also signals price.
  if (topics.has("recommend") && !service && !topics.has("time")) return done("recommend", recommendAnswer(lang));

  if (service) {
    if (topics.has("price")) return done(`price:${service.slug}`, servicePricing(lang, service, money));
    if (topics.has("time")) return done(`time:${service.slug}`, serviceTimeline(lang, service));
    if (topics.has("contact") && !topics.has("services")) return done("contact", contactAnswer(lang));
    return done(`service:${service.slug}`, serviceOverview(lang, service, money));
  }

  if (topics.has("payment")) return done("payment", paymentAnswer(lang));
  if (topics.has("price")) return done("price", allPricing(lang, money));
  if (topics.has("time")) return done("time", allTimelines(lang));
  if (topics.has("ownership")) return done("ownership", ownershipAnswer(lang));
  if (topics.has("extras")) return done("extras", extrasAnswer(lang));
  if (topics.has("changes")) return done("changes", changesAnswer(lang, money));
  if (topics.has("work")) return done("work", workAnswer(lang));
  if (topics.has("process") || /how (does|do) (it|this|you) work|cara kerja/.test(raw)) return done("process", processAnswer(lang));
  if (topics.has("contact")) return done("contact", contactAnswer(lang));
  if (topics.has("tech")) return done("tech", techAnswer(lang));
  if (topics.has("location")) return done("location", locationAnswer(lang));
  if (topics.has("team")) return done("team", teamAnswer(lang));
  if (topics.has("language")) return done("location", locationAnswer(lang));
  if (topics.has("recommend")) return done("recommend", recommendAnswer(lang));
  if (topics.has("services") || /what (do|can) you (do|build|make)|bisa (apa|bikin)/.test(raw)) return done("services", servicesOverview(lang));
  if (topics.has("identity")) return done("identity", identityAnswer(lang));
  if (topics.has("thanks")) return done("thanks", thanksAnswer(lang));
  if (topics.has("greeting")) return done("greeting", greetingAnswer(lang, person));

  return done("unknown", unknownAnswer(lang));
}
