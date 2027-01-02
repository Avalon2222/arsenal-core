/**
 * The site search index: every place a visitor may want to reach, in one language.
 * Pages, services, packages, projects, questions, founders and a few actions, each with
 * hidden keywords in English and Indonesian so that "kosan", "umroh" or "harga" land
 * where they should. The same list, in compact form, is what the AI route reads.
 * Safe to import from both server and client code.
 */
import { generalFaqsFor } from "../../content/faq.ts";
import { industries } from "../../content/industries.ts";
import { PROFILE_SECTIONS, profileFor } from "../../content/profile.ts";
import { bekasiPages, bekasiPath, bekasiText } from "../../content/bekasi.ts";
import { localPages, localPath, localText } from "../../content/local.ts";
import { articlePath, articles } from "../../content/articles/index.ts";
import { nichePages, nichePath, nicheText } from "../../content/niche.ts";
import { toolPath, tools } from "../../content/tools.ts";
import { brandPath, brands } from "../../content/brands.ts";
import { servicesFor } from "../../content/services.ts";
import { BUNDLES, currencyOf, formatMoney, NOTHING, pricingFor } from "../../content/pricing.ts";
import type { Currency } from "../../content/pricing.ts";
import { site, whatsappDisplay, whatsappLink } from "../../content/site.ts";
import { foundersFor } from "../../content/team.ts";
import { conceptWorkFor, demoLink } from "../../content/work.ts";
import type { IconName } from "../../components/Icon.tsx";

export type Lang = "en" | "id";

export type SearchGroup = "page" | "service" | "project" | "package" | "faq" | "person" | "action";

export type SearchEntry = {
  /** Stable and the same in both languages, e.g. "project:adfa-kos". */
  id: string;
  group: SearchGroup;
  title: string;
  subtitle: string;
  /** Hidden words that should also find this entry, in both languages. */
  keywords: string[];
  /** One short line for the AI catalogue. */
  brief: string;
  /** A path on this site, without language prefix, with the #id of the spot on the page. */
  href: string;
  /** The running demo of a project, opened in a new tab. */
  live?: string;
  /** External addresses (social profiles, email) open in a new tab. */
  external?: boolean;
  /** Special actions handled by the palette itself. */
  action?: "chat" | "lang";
  icon: IconName;
  /** A page to read about a subject. It gives way to the demo or service with the same name. */
  reading?: boolean;
};

/** The number of home questions shown on the home page (the rest are only in the assistant's knowledge). */
export const HOME_FAQ_COUNT = 7;

/** Words that should find each service, beyond its own name. */
const serviceWords: Record<string, string[]> = {
  websites: ["website", "web", "site", "landing page", "company profile", "situs", "laman", "toko online", "katalog", "catalogue", "domain", "seo", "homepage", "profil perusahaan"],
  "ai-chatbots": ["chatbot", "bot", "whatsapp", "wa", "asisten", "assistant", "ai", "customer service", "cs", "autoreply", "balas otomatis", "telegram", "llm"],
  "data-dashboards": ["dashboard", "dasbor", "grafik", "chart", "excel", "spreadsheet", "google sheets", "laporan penjualan", "sales report", "kpi", "analytics", "data analytics", "analisis data", "analitik", "visualisasi", "stok", "stock", "cash flow", "arus kas"],
  automation: ["automation", "otomasi", "otomatis", "workflow", "workflow automation", "otomasi workflow", "optimization", "optimasi", "rekap", "recap", "invoice", "faktur", "laporan otomatis", "integrasi", "integration", "script", "zapier", "n8n"],
  "promo-videos": ["ai content", "konten ai", "ai promo video", "video promosi", "video", "ai video", "video ai", "videos", "reels", "reel", "tiktok", "ig", "instagram", "konten", "content", "promo", "iklan", "ads", "short video", "video pendek", "editing", "edit video", "foto", "photo", "photos", "foto produk", "product photo", "foto postingan", "postingan", "postingan feed", "feed post", "carousel", "desain promo"],
  "social-media": ["sosmed", "social media", "medsos", "admin sosmed", "admin instagram", "admin tiktok", "social media handling", "social media management", "kelola instagram", "kelola akun", "konten harian", "daily content", "posting harian", "feed", "followers", "caption", "jadwal konten", "content calendar", "kalender konten", "manage instagram"],
  "care-plans": ["maintenance", "perawatan", "hosting", "backup", "update", "bulanan", "monthly", "retainer", "support", "uptime", "langganan", "subscription", "tahunan", "yearly", "after launch", "setelah launch"],
};

/** Words that should find each concept project, beyond its title and summary. */
const projectWords: Record<string, string[]> = {
  "sangga-wastu": ["kontraktor", "contractor", "konstruksi", "construction", "bangunan", "renovasi", "estimasi biaya", "scroll scene", "3d", "arsitek"],
  "adfa-cafe": ["cafe", "kafe", "kopi", "coffee", "coffee shop", "kedai kopi", "kasir", "pos", "layar dapur", "kitchen display", "pesan dari meja", "qr", "reservasi meja", "denah meja", "member", "scroll film"],
  "adfa-kos": ["kos", "kosan", "kost", "indekos", "boarding house", "kamar", "room", "sewa", "rent", "penghuni", "tenant", "tur rumah"],
  "dwara-properti": ["properti", "property", "real estate", "rumah", "house", "agen", "agent", "jual rumah", "listing", "house tour", "perumahan"],
  "sekar-janji": ["wedding", "pernikahan", "nikah", "wo", "wedding organizer", "pengantin", "bride", "venue", "resepsi"],
  "arka-motor-gallery": ["showroom", "mobil", "car", "cars", "dealer", "otomotif", "automotive", "kendaraan", "vehicle", "test drive", "putar 360"],
  "kafilah-zamrud": ["umrah", "umroh", "haji", "hajj", "travel", "biro perjalanan", "ibadah", "mekkah", "makkah", "madinah", "manasik", "jamaah"],
  "adfa-saos": ["saos", "saus", "sauce", "sambal", "bumbu", "fmcg", "makanan", "food brand", "produsen", "pabrik"],
  "notaris-wiradipta": ["notaris", "notary", "ppat", "akta", "deed", "legal", "hukum", "kantor notaris", "tanda tangan"],
  "sela-coffee": ["coffee", "kopi", "cafe", "kafe", "coffee shop", "kedai kopi", "roastery", "menu", "warung kopi"],
  "dulang-laras": ["catering", "katering", "makanan", "food", "menu", "prasmanan", "buffet", "pesan makanan", "acara", "event"],
  "garis-barber": ["barber", "barbershop", "pangkas rambut", "cukur", "potong rambut", "booking", "reservasi", "salon", "haircut", "appointment", "umkm"],
  "adfa-call": ["telepon", "telpon", "phone", "call", "resepsionis", "receptionist", "voice ai", "ai suara", "voice agent", "angkat telepon", "klinik gigi", "dental", "dokter gigi", "janji temu", "appointment", "call center", "customer service"],
  "tepi-kala": ["cafe chatbot", "kafe", "kopi", "coffee", "chatbot website", "pesan meja", "reservasi", "menu"],
  "sigap-wa": ["whatsapp", "wa", "chatbot whatsapp", "hijab", "toko baju", "fashion", "order", "pesanan", "balas otomatis", "cs"],
  telusur: ["dokumen", "document", "sop", "pdf", "klinik", "clinic", "tanya dokumen", "knowledge base", "arsip", "cari di dokumen", "rag"],
  "laris-board": ["dashboard penjualan", "sales dashboard", "omzet", "revenue", "laporan", "report", "grafik", "chart", "toko", "retail"],
  timbang: ["review karyawan", "kinerja", "performance review", "penilaian", "appraisal", "kpi", "hr", "hrd", "sdm", "karyawan", "employee", "kenaikan gaji", "raise", "bonus", "promosi", "rekap otomatis"],
  takar: ["stok", "stock", "forecast", "prediksi", "ramalan", "food waste", "sisa makanan", "dapur", "bahan baku", "inventory", "inventaris"],
  "ops-autopilot": ["otomasi", "automation", "google sheets", "spreadsheet", "rekap otomatis", "laporan harian", "daily report", "reminder", "kopi", "autopilot"],
  "tilik-transfer": ["bukti transfer", "transfer palsu", "fake transfer", "penipuan", "fraud", "scam", "cek bukti", "pembayaran", "payment proof", "m-banking"],
  "pindai-nota": ["nota", "struk", "receipt", "invoice", "faktur", "kuitansi", "ocr", "scan", "pindai", "pembukuan", "bookkeeping", "pengeluaran", "expense"],
  "sahut-review": ["review", "ulasan", "google maps", "rating", "bintang", "balas review", "reply review", "reputasi", "bakmi", "restoran", "restaurant"],
  "ketuk-pos": ["pos", "kasir", "point of sale", "cashier", "mesin kasir", "cafe", "kafe", "pesanan", "order", "struk", "receipt"],
  "tepat-shift": ["absensi", "attendance", "shift", "jadwal", "schedule", "gaji", "payroll", "slip gaji", "karyawan", "staff", "employee", "bakery", "roti"],
  tutur: ["voice note", "pesan suara", "vn", "suara", "audio", "transkrip", "order", "pesanan", "grocery", "sayur", "warung", "speech to text"],
};

/** Words that should find each of the general questions, in the order of content/faq.ts. */
const generalFaqWords: string[][] = [
  ["bayar", "payment", "pembayaran", "dp", "uang muka", "deposit", "transfer", "cicil", "termin", "invoice"],
  ["dua harga", "two prices", "coret", "crossed out", "harga normal", "regular price", "launching", "launch price", "promo", "diskon", "discount", "klien pertama", "first clients"],
  ["biaya tambahan", "extra cost", "hidden", "tersembunyi", "domain", "hosting", "whatsapp api", "third party", "pihak ketiga"],
  ["own", "ownership", "milik", "kepemilikan", "source code", "kode sumber", "hak", "rights", "akun", "account"],
  ["mulai", "start", "butuh apa", "what do you need", "logo", "konten", "content", "bahan", "materials", "persiapan"],
  ["revisi", "revision", "changes", "perubahan", "after launch", "setelah launch", "garansi", "warranty", "fix", "perbaikan", "bug"],
  ["wajib", "required", "harus", "must", "perawatan", "care plan", "langganan", "subscription", "bulan pertama", "first month", "gratis", "free"],
  ["sistem lama", "existing system", "integrasi", "integration", "migrasi", "migration", "ganti sistem", "legacy"],
  ["klien", "client", "referensi", "references", "testimoni", "testimonial", "portfolio", "bukti"],
  ["lokasi", "location", "dimana", "where", "kota", "city", "remote", "luar kota", "berbasis", "based"],
];

const text = {
  en: {
    pages: {
      home: ["Home", "Start of the page", ["beranda", "top", "atas", "mulai", "start", "awal"]],
      services: ["Services", "The seven things we do", ["layanan", "jasa", "what do you do", "offer", "menu layanan"]],
      work: ["Work", "Concept projects you can try", ["karya", "portfolio", "portofolio", "projects", "proyek", "demo", "contoh", "examples", "hasil kerja", "case study", "studi kasus"]],
      allWork: ["All projects", "The full portfolio, with filters per service", ["semua proyek", "all work", "daftar proyek", "list", "filter"]],
      process: ["How a project runs", "Six stages, from your first brief to a live product", ["process", "proses", "langkah", "steps", "timeline", "berapa lama", "how long"]],
      flow: ["How it works", "The whole road from brief to live, and what to have ready", ["cara kerja", "how it works", "alur", "flow", "tahap", "stages", "siapkan", "prepare", "checklist", "bahan", "revisi", "revision", "garansi"]],
      brief: ["Project brief", "The brief form on a page of its own, about five minutes", ["brief", "form", "formulir", "isi brief", "kirim brief", "send a brief", "mulai", "upload", "unggah"]],
      packages: ["Packages", "Foundation, Pillar and Keystone, every price published", ["harga", "price", "pricing", "biaya", "cost", "tarif", "quote", "penawaran", "paket", "package", "foundation", "pillar", "keystone", "budget", "murah", "mahal", "how much", "berapa", "promo", "launching", "diskon", "discount"]],
      comparePackages: ["All prices", "Packages, single services, AI Content and care after launch, side by side", ["bandingkan", "compare", "pricing page", "detail paket", "tabel", "price list", "daftar harga", "satuan", "single service"]],
      build: ["Build your package", "Pick services, AI Content and care, and see the total as you go", ["build", "builder", "custom", "susun", "susun paket", "pilih sendiri", "kalkulator", "calculator", "estimate", "estimasi", "simulasi", "total", "konfigurasi", "configure", "mix", "gabung"]],
      about: ["About the studio", "Vision, mission, and who runs the studio", ["tentang", "about us", "siapa", "who are you", "company", "perusahaan", "studio", "visi", "misi", "vision", "mission", "story", "cerita"]],
      why: ["How we work", "Six principles we keep on every project", ["prinsip", "principles", "values", "nilai", "why us", "kenapa", "mengapa", "cara kami bekerja", "janji"]],
      faq: ["Questions", "Answers to what people ask before the first call", ["faq", "pertanyaan", "tanya", "questions", "answers", "jawaban", "help", "bantuan"]],
      contact: ["Start a project", "Send a brief, or write to us", ["contact", "kontak", "hubungi", "brief", "mulai proyek", "pesan", "order", "hire", "sewa jasa", "konsultasi", "consultation", "email", "whatsapp", "tanya harga", "get a quote", "book", "booking"]],
      profile: ["Studio profile", "Facts about the studio, with sources", ["profil", "profile", "fakta", "facts", "sejarah", "history", "berdiri", "founded", "legal", "resmi", "official", "wiki", "ensiklopedia"]],
      tools: ["Free tools", "WhatsApp link, QR code, cost, invoice, receipt and discount", ["alat", "alat gratis", "tools", "free", "gratis", "generator"]],
      areas: ["Service area", "Bekasi, Cirebon and every kind of business we have a page for", ["area", "lokasi", "location", "kota", "city", "cities", "wilayah", "jangkauan", "coverage"]],
      privacy: ["Privacy policy", "What the brief form and the assistant do with your data", ["privasi", "privacy", "data", "kebijakan", "policy", "cookie", "gdpr", "pdp", "keamanan data"]],
      terms: ["Terms of service", "Agreement, payment, refunds, ownership and disputes", ["terms", "syarat", "ketentuan", "conditions", "refund", "pengembalian dana", "cancel", "batal", "contract", "kontrak", "perjanjian", "liability", "tos", "legal"]],
      ip: ["Intellectual property", "What belongs to us, and what we do about copies", ["copyright", "hak cipta", "trademark", "merek", "brand", "copy", "tiru", "plagiat", "copycat", "lisensi", "license", "infringement", "pelanggaran"]],
    },
    groups: { page: "Pages", service: "Services", project: "Projects", package: "Packages", faq: "Questions", person: "Founders", action: "Actions" },
    bekasiTitle: "Web developer in Bekasi",
    localTitle: "Web developer in Cirebon",
    profileSection: (title: string) => `Studio profile · ${title}`,
    profileSub: "A section of the studio profile",
    servicePage: "Service",
    projectSub: (kind: string) => kind,
    packageSub: (label: string, service: string) => `${label} · ${service}`,
    faqSub: "Question",
    faqService: (service: string) => `Question · ${service}`,
    founder: "Founder",
    chat: ["Ask the Quartermaster", "The assistant answers in full sentences, day and night", ["chat", "chatbot", "assistant", "asisten", "tanya", "ask", "question", "help", "bantuan", "ai"]],
    lang: ["Baca dalam Bahasa Indonesia", "Switch this page to Indonesian", ["indonesia", "bahasa", "indonesian", "id", "language", "terjemahan", "translate", "ganti bahasa"]],
    instagram: ["Instagram", "@adfastones on Instagram", ["ig", "insta", "sosmed", "social", "sosial media"]],
    tiktok: ["TikTok", "@adfastones on TikTok", ["tt", "video", "sosmed", "social"]],
    whatsapp: ["Chat on WhatsApp", whatsappDisplay(), ["wa", "phone", "number", "nomor", "telepon", "telp", "call", "chat"]],
    email: ["Email us", site.contact.email, ["mail", "surel", "kirim email", "write", "tulis"]],
  },
  id: {
    pages: {
      home: ["Beranda", "Bagian paling atas", ["home", "top", "atas", "mulai", "start", "awal"]],
      services: ["Layanan", "Tujuh hal yang kami kerjakan", ["services", "jasa", "apa saja", "tawaran", "offer", "menu layanan"]],
      work: ["Karya", "Proyek konsep yang bisa langsung dicoba", ["work", "portfolio", "portofolio", "projects", "proyek", "demo", "contoh", "examples", "hasil kerja", "case study", "studi kasus"]],
      allWork: ["Semua proyek", "Portofolio lengkap, dengan filter per layanan", ["all projects", "all work", "daftar proyek", "list", "filter"]],
      process: ["Cara proyek berjalan", "Enam tahap, dari brief pertama sampai produk live", ["process", "proses", "langkah", "steps", "timeline", "berapa lama", "how long"]],
      flow: ["Cara kerja", "Seluruh alur dari brief sampai live, dan apa yang perlu disiapkan", ["cara kerja", "how it works", "alur", "flow", "tahap", "stages", "siapkan", "prepare", "checklist", "bahan", "revisi", "revision", "garansi"]],
      brief: ["Brief proyek", "Form brief di halaman sendiri, sekitar lima menit", ["brief", "form", "formulir", "isi brief", "kirim brief", "send a brief", "mulai", "upload", "unggah"]],
      packages: ["Paket", "Foundation, Pillar, dan Keystone, semua harganya tertera", ["harga", "price", "pricing", "biaya", "cost", "tarif", "quote", "penawaran", "paket", "package", "foundation", "pillar", "keystone", "budget", "murah", "mahal", "how much", "berapa", "promo", "launching", "diskon", "discount"]],
      comparePackages: ["Semua harga", "Paket, layanan satuan, AI Content, dan perawatan setelah launch, berdampingan", ["compare", "pricing page", "detail paket", "tabel", "perbandingan", "price list", "daftar harga", "satuan", "single service"]],
      build: ["Susun paket Anda", "Pilih layanan, AI Content, dan perawatan, lalu lihat totalnya langsung", ["build", "builder", "custom", "susun", "susun paket", "pilih sendiri", "kalkulator", "calculator", "estimate", "estimasi", "simulasi", "total", "konfigurasi", "configure", "mix", "gabung"]],
      about: ["Tentang studio", "Visi, misi, dan siapa yang menjalankannya", ["about", "about us", "siapa", "who are you", "company", "perusahaan", "studio", "visi", "misi", "vision", "mission", "story", "cerita"]],
      why: ["Cara kami bekerja", "Enam prinsip yang kami pegang di setiap proyek", ["prinsip", "principles", "values", "nilai", "why us", "kenapa", "mengapa", "how we work", "janji"]],
      faq: ["Pertanyaan", "Jawaban untuk yang sering ditanya sebelum telepon pertama", ["faq", "pertanyaan", "tanya", "questions", "answers", "jawaban", "help", "bantuan"]],
      contact: ["Mulai proyek", "Kirim brief, atau tulis ke kami", ["contact", "kontak", "hubungi", "brief", "start a project", "pesan", "order", "hire", "sewa jasa", "konsultasi", "consultation", "email", "whatsapp", "tanya harga", "minta penawaran", "book", "booking"]],
      profile: ["Profil studio", "Fakta tentang studio, lengkap dengan sumbernya", ["profil", "profile", "fakta", "facts", "sejarah", "history", "berdiri", "founded", "legal", "resmi", "official", "wiki", "ensiklopedia"]],
      tools: ["Alat gratis", "Link WA, QR code, HPP, invoice, kwitansi, dan diskon", ["alat", "tools", "free tools", "gratis", "generator"]],
      areas: ["Area layanan", "Bekasi, Cirebon, dan semua jenis usaha yang punya halaman sendiri", ["area", "lokasi", "location", "kota", "city", "wilayah", "daerah", "jangkauan", "coverage"]],
      privacy: ["Kebijakan privasi", "Apa yang dilakukan formulir brief dan asisten dengan data Anda", ["privasi", "privacy", "data", "kebijakan", "policy", "cookie", "gdpr", "pdp", "keamanan data"]],
      terms: ["Syarat layanan", "Perjanjian, pembayaran, pengembalian dana, kepemilikan, dan sengketa", ["terms", "syarat", "ketentuan", "conditions", "refund", "pengembalian dana", "cancel", "batal", "contract", "kontrak", "perjanjian", "liability", "tos", "legal"]],
      ip: ["Kekayaan intelektual", "Apa yang menjadi milik kami, dan tindakan kami terhadap tiruan", ["copyright", "hak cipta", "trademark", "merek", "brand", "copy", "tiru", "plagiat", "copycat", "lisensi", "license", "infringement", "pelanggaran"]],
    },
    groups: { page: "Halaman", service: "Layanan", project: "Proyek", package: "Paket", faq: "Pertanyaan", person: "Founder", action: "Aksi" },
    bekasiTitle: "Website developer Bekasi",
    localTitle: "Web developer Cirebon",
    profileSection: (title: string) => `Profil studio · ${title}`,
    profileSub: "Bagian dari profil studio",
    servicePage: "Layanan",
    projectSub: (kind: string) => kind,
    packageSub: (label: string, service: string) => `${label} · ${service}`,
    faqSub: "Pertanyaan",
    faqService: (service: string) => `Pertanyaan · ${service}`,
    founder: "Founder",
    chat: ["Tanya Quartermaster", "Asisten yang menjawab dengan kalimat lengkap, siang dan malam", ["chat", "chatbot", "assistant", "asisten", "tanya", "ask", "question", "help", "bantuan", "ai"]],
    lang: ["Read in English", "Buka halaman ini dalam bahasa Inggris", ["english", "inggris", "bahasa", "en", "language", "terjemahan", "translate", "ganti bahasa"]],
    instagram: ["Instagram", "@adfastones di Instagram", ["ig", "insta", "sosmed", "social", "sosial media"]],
    tiktok: ["TikTok", "@adfastones di TikTok", ["tt", "video", "sosmed", "social"]],
    whatsapp: ["Chat di WhatsApp", whatsappDisplay(), ["wa", "phone", "number", "nomor", "telepon", "telp", "hubungi", "chat"]],
    email: ["Kirim email", site.contact.email, ["mail", "surel", "email kami", "write", "tulis"]],
  },
} satisfies Record<Lang, unknown>;

type PageLine = readonly [string, string, string[]];

/** A [title, subtitle, keywords] line as written in `text` above. */
const line = (value: unknown) => value as PageLine;

const pageHrefs: Record<keyof (typeof text)["en"]["pages"], string> = {
  home: "/#top",
  services: "/#services",
  work: "/#work",
  allWork: "/work",
  process: "/#process",
  flow: "/how-it-works",
  brief: "/brief",
  packages: "/#pricing",
  comparePackages: "/pricing",
  build: "/build",
  about: "/#about",
  why: "/#why",
  faq: "/#faq",
  contact: "/#contact",
  profile: "/profile",
  tools: "/alat",
  areas: "/area-layanan",
  privacy: "/privacy",
  terms: "/terms",
  ip: "/intellectual-property",
};

const pageIcons: Partial<Record<keyof typeof pageHrefs, IconName>> = {
  services: "spark",
  work: "browser",
  allWork: "browser",
  process: "clock",
  packages: "flow",
  comparePackages: "flow",
  build: "sliders",
  about: "user",
  why: "check",
  faq: "chat",
  contact: "mail",
  profile: "user",
  tools: "spark",
  privacy: "shield",
  terms: "check",
  ip: "shield",
};

const serviceIcons: Record<string, IconName> = { websites: "browser", "ai-chatbots": "chat", "data-dashboards": "chart", automation: "flow", "promo-videos": "play", "social-media": "calendar", "care-plans": "shield" };

/** `clean("Website · Boarding house")` → "Website Boarding house": the words a keyword list can use. */
function words(value: string): string[] {
  return value
    .split(/[·,/&]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Words a project or a service already answers to. A kind of business only adds the ones nothing else claims. */
const claimed = new Set([...Object.values(projectWords).flat(), ...Object.values(serviceWords).flat()].flatMap((word) => word.split(/[\s-]+/)));
const newWords = (industry: { words: string[] }) => industry.words.filter((word) => !word.split(/[\s-]+/).some((part) => claimed.has(part)));

const cache: Partial<Record<`${Lang}:${Currency}`, SearchEntry[]>> = {};

/** Every searchable entry, in one language and currency. Built once for each. */
export function searchIndex(lang: Lang, currency: Currency = currencyOf(lang)): SearchEntry[] {
  const cached = cache[`${lang}:${currency}`];
  if (cached) return cached;
  const t = text[lang];
  const entries: SearchEntry[] = [];

  for (const [key, line] of Object.entries(t.pages) as unknown as [keyof typeof pageHrefs, PageLine][]) {
    entries.push({ id: `page:${key}`, group: "page", title: line[0], subtitle: line[1], keywords: line[2], brief: line[1], href: pageHrefs[key], icon: pageIcons[key] || "arrow" });
  }

  for (const page of bekasiPages) {
    const words_ = bekasiText(lang, page.slug);
    entries.push({
      id: `bekasi:${page.slug || "bekasi"}`,
      group: "page",
      title: page.slug ? `${words_.crumb} · Bekasi` : t.bekasiTitle,
      subtitle: words_.card,
      keywords: ["bekasi", ...(page.slug ? [] : ["terdekat", "nearby", "lokal", "local", "jawa barat", "west java"]), ...page.words],
      brief: words_.card,
      href: bekasiPath(page.slug),
      icon: "arrow",
      ...(page.slug ? { reading: true } : {}),
    });
  }

  for (const page of localPages) {
    const words_ = localText(lang, page.slug);
    entries.push({
      id: `local:${page.slug || "cirebon"}`,
      group: "page",
      title: page.slug ? `${words_.crumb} · Cirebon` : t.localTitle,
      subtitle: words_.card,
      keywords: ["cirebon", "ciayumajakuning", ...(page.slug ? [] : ["jawa barat", "west java"]), ...page.slug.split("-").filter((word) => ["kuningan", "indramayu", "majalengka"].includes(word))],
      brief: words_.card,
      href: localPath(page.slug),
      icon: "arrow",
    });
  }

  for (const page of nichePages) {
    const words_ = nicheText(lang, page.slug);
    entries.push({
      id: `niche:${page.slug || "all"}`,
      group: "page",
      title: page.slug && page.slug !== "biaya" ? `Website · ${words_.crumb}` : words_.crumb,
      subtitle: words_.card,
      keywords: page.words,
      brief: words_.card,
      href: nichePath(page.slug),
      icon: "arrow",
      reading: true,
    });
  }

  for (const tool of tools) {
    const words_ = tool[lang];
    entries.push({
      id: `tool:${tool.slug}`,
      group: "page",
      title: words_.name,
      subtitle: words_.card,
      keywords: tool.words,
      brief: words_.card,
      href: toolPath(tool.slug),
      icon: tool.icon,
      reading: true,
    });
  }

  for (const article of articles) {
    const words_ = article[lang];
    entries.push({
      id: `article:${article.slug}`,
      group: "page",
      title: words_.title,
      subtitle: words_.description,
      keywords: article.words,
      brief: words_.description,
      href: articlePath(article.slug),
      icon: "arrow",
      reading: true,
    });
  }

  for (const brand of brands) {
    entries.push({
      id: `brand:${brand.slug}`,
      group: "page",
      title: brand.name,
      subtitle: brand[lang].short,
      keywords: [brand.accounts[0]!.handle.slice(1), "adfa group", "grup adfa", ...(brand.slug === "adfa-letters" ? ["ebook", "buku"] : ["parent brand", "brand induk"])],
      brief: brand[lang].short,
      href: brandPath(brand.slug),
      icon: "arrow",
    });
  }

  const profile = profileFor(lang);
  for (const section of PROFILE_SECTIONS) {
    if (section === "references") continue;
    entries.push({
      id: `profile:${section}`,
      group: "page",
      title: t.profileSection(profile.sections[section]),
      subtitle: t.profileSub,
      keywords: [section, "profil", "profile"],
      brief: `${profile.sections[section]} (studio profile)`,
      href: `/profile#${section}`,
      icon: "user",
    });
  }

  const services = servicesFor(lang);
  for (const service of services) {
    entries.push({
      id: `service:${service.slug}`,
      group: "service",
      title: service.name,
      subtitle: service.tagline,
      keywords: [service.shortName, ...words(service.name), ...(serviceWords[service.slug] || [])],
      brief: service.summaryId && lang === "id" ? service.summaryId : service.tagline,
      href: `/services/${service.slug}`,
      icon: serviceIcons[service.slug] || "spark",
    });
    for (const pack of service.packages) {
      const price = formatMoney(pack.price?.[currency].launch ?? NOTHING[currency], currency, lang);
      entries.push({
        id: `package:${service.slug}:${pack.id}`,
        group: "package",
        title: pack.name,
        subtitle: `${price} · ${t.packageSub(pack.label, service.shortName)}`,
        keywords: [pack.label, pack.id, service.shortName, ...words(service.name), ...(serviceWords[service.slug] || []).slice(0, 4), "paket", "package", "harga", "price"],
        brief: `${service.shortName} ${pack.label.toLowerCase()} ${price}: ${pack.meta}. ${pack.bestFor}`,
        href: `/services/${service.slug}#packages`,
        icon: "flow",
      });
    }
    service.faqs.forEach((faq, index) => {
      entries.push({
        id: `faq:${service.slug}:${index + 1}`,
        group: "faq",
        title: faq.q,
        subtitle: t.faqService(service.shortName),
        keywords: [service.shortName, ...(serviceWords[service.slug] || []).slice(0, 3)],
        brief: faq.q,
        href: `/services/${service.slug}#faq-${index + 1}`,
        icon: "chat",
      });
    });
  }

  const pricing = pricingFor(lang);
  for (const bundle of BUNDLES) {
    const words_ = pricing.bundles[bundle.id];
    entries.push({
      id: `bundle:${bundle.id}`,
      group: "package",
      title: words_.name,
      subtitle: `${formatMoney(bundle.price[currency].launch, currency, lang)} · ${words_.tagline}`,
      // A kind of business ("laundry", "bengkel") finds the package that suits it, whether or not a demo exists for it.
      keywords: [bundle.id, "paket", "package", "bundle", "harga", "price", ...bundle.services.map((id) => pricing.single[id]), ...bundle.services.flatMap((id) => (serviceWords[id] || []).slice(0, 3)), ...industries.filter((industry) => industry.bundle === bundle.id).flatMap(newWords)],
      brief: `${words_.name} package, ${formatMoney(bundle.price[currency].launch, currency, lang)} (regular ${formatMoney(bundle.price[currency].regular, currency, lang)}): ${words_.tagline} ${words_.bestFor}`,
      href: `/pricing#bundle-${bundle.id}`,
      icon: "flow",
    });
  }

  for (const item of conceptWorkFor(lang)) {
    const serviceNames = item.services.map((slug) => services.find((service) => service.slug === slug)?.shortName || slug);
    entries.push({
      id: `project:${item.slug}`,
      group: "project",
      title: item.title,
      subtitle: t.projectSub(item.kind),
      // The two projects closest to a kind of business are found by its words too.
      keywords: [...item.slug.split("-"), ...words(item.kind), ...item.stack, ...serviceNames, ...(projectWords[item.slug] || []), ...industries.filter((industry) => industry.work.slice(0, 2).includes(item.slug)).flatMap(newWords)],
      brief: `${item.kind}: ${item.hook}`,
      href: `/work#work-${item.slug}`,
      live: demoLink(item.live, lang),
      icon: "browser",
    });
  }

  generalFaqsFor(lang)
    .slice(0, HOME_FAQ_COUNT)
    .forEach((faq, index) => {
      entries.push({
        id: `faq:general:${index + 1}`,
        group: "faq",
        title: faq.q,
        subtitle: t.faqSub,
        keywords: ["faq", ...(generalFaqWords[index] || [])],
        brief: faq.q,
        href: `/#faq-${index + 1}`,
        icon: "chat",
      });
    });

  for (const founder of foundersFor(lang)) {
    entries.push({
      id: `person:${founder.id}`,
      group: "person",
      title: founder.name,
      subtitle: `${founder.role} · ${founder.focus}`,
      keywords: [...founder.name.split(/\s+/), "founder", "pendiri", "tim", "team", "siapa", "who", ...words(founder.focus)],
      brief: `${founder.role}: ${founder.focus}`,
      href: `/#founder-${founder.id}`,
      icon: "user",
    });
  }

  const chat = line(t.chat);
  entries.push({ id: "action:chat", group: "action", title: chat[0], subtitle: chat[1], keywords: chat[2], brief: chat[1], href: "/#assistant", action: "chat", icon: "chat" });
  const other = line(t.lang);
  entries.push({ id: "action:lang", group: "action", title: other[0], subtitle: other[1], keywords: other[2], brief: other[1], href: "/", action: "lang", icon: "arrow" });
  for (const profile of site.social) {
    const social = line(profile.kind === "instagram" ? t.instagram : t.tiktok);
    entries.push({ id: `action:${profile.kind}`, group: "action", title: social[0], subtitle: social[1], keywords: [...social[2], profile.handle], brief: social[1], href: profile.href, external: true, icon: profile.kind === "instagram" ? "instagram" : "tiktok" });
  }
  const whatsapp = whatsappLink(lang);
  if (whatsapp) {
    const chatLine = line(t.whatsapp);
    entries.push({ id: "action:whatsapp", group: "action", title: chatLine[0], subtitle: chatLine[1], keywords: [...chatLine[2], "whatsapp", "kontak", "contact"], brief: `WhatsApp: ${chatLine[1]}`, href: whatsapp, external: true, icon: "whatsapp" });
  }
  if (site.contact.email) {
    const email = line(t.email);
    entries.push({ id: "action:email", group: "action", title: email[0], subtitle: email[1], keywords: [...email[2], "email", "kontak", "contact"], brief: `Email: ${site.contact.email}`, href: `mailto:${site.contact.email}`, external: true, icon: "mail" });
  }

  cache[`${lang}:${currency}`] = entries;
  return entries;
}

export function groupLabel(lang: Lang, group: SearchGroup): string {
  return text[lang].groups[group];
}

/** Entries that do not depend on a query: the places visitors ask for most. */
export const QUICK_PICKS = ["page:services", "page:work", "page:packages", "page:contact", "action:chat", "page:profile"];

/**
 * The index as compact text for the AI route: one line per entry, "id | title | brief".
 * Packages and service questions are left out: the model can point at the service instead.
 */
export function catalogText(lang: Lang): string {
  return searchIndex(lang)
    .filter((entry) => entry.group !== "package" && !(entry.id.startsWith("local:") && entry.id !== "local:cirebon") && !(entry.id.startsWith("bekasi:") && entry.id !== "bekasi:bekasi") && !entry.id.startsWith("niche:") && !entry.id.startsWith("article:") && !entry.id.startsWith("tool:") && !(entry.group === "faq" && !entry.id.startsWith("faq:general:")) && !entry.external && entry.action !== "lang")
    .map((entry) => `${entry.id} | ${entry.title} | ${entry.brief.slice(0, 110)}`)
    .join("\n");
}
