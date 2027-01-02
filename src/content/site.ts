/**
 * Everything that identifies the company lives here.
 * Renaming the studio means changing COMPANY_NAME: the header, footer, page titles,
 * favicon, social image and the assistant all read from it.
 */
export const COMPANY_NAME = "ADFA STONES";

/** What the four letters of ADFA stand for. */
export const COMPANY_EXPANSION = "Accelerating Digital Frontiers & Advancement";

/** "ADFA STONES" becomes "AS". Used where the full name does not fit. */
export const COMPANY_INITIALS = COMPANY_NAME.split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((word) => word[0]!.toUpperCase())
  .join("");

/**
 * The one public address of the site. Canonical links, hreflang, the sitemap and share cards
 * all use it. It is written out here because Vercel's own "production domain" variable can
 * return an older domain of this project. The old vercel.app addresses redirect here.
 */
export const SITE_URL = "https://adfastones.com";

export const site = {
  name: COMPANY_NAME,
  expansion: COMPANY_EXPANSION,
  initials: COMPANY_INITIALS,
  url: SITE_URL,
  tagline: "Digital tools that earn their keep.",
  description: `${COMPANY_NAME} (${COMPANY_EXPANSION}) is a two-person studio for websites, AI chatbots, data analytics & dashboards, workflow optimization and AI content for posts, made for every type of business and company. Clear scope, a price agreed upfront, delivered in days.`,
  /** The home town of the studio. There is no walk-in office, so no street address anywhere. */
  base: "Bekasi, West Java, Indonesia",
  country: "Indonesia",
  languages: "English and Bahasa Indonesia",
  founded: 2026,
  /** The official founding date, as an ISO date. */
  foundedOn: "2026-12-22",

  /**
   * Contact channels. Leave a channel empty to hide it everywhere.
   *   email     a plain address, e.g. "hello@example.com"
   *   whatsapp  digits only with the country code, e.g. "6281234567890"
   * While both are empty, contact buttons fall back to `fallbackUrl`.
   */
  contact: {
    email: "adfastones@gmail.com",
    whatsapp: "6285121621133",
    fallbackUrl: `${SITE_URL}/#contact`,
    fallbackLabel: "Send us a brief",
  },

  /** Social profiles, shown in the footer and the contact section. */
  social: [
    { kind: "instagram", label: "Instagram", handle: "@adfastones", href: "https://www.instagram.com/adfastones/" },
    { kind: "tiktok", label: "TikTok", handle: "@adfastones", href: "https://www.tiktok.com/@adfastones" },
  ],

  /** The other official profiles. Not shown on the site, but search engines read them as the same company. */
  profiles: ["https://www.facebook.com/adfastones", "https://www.linkedin.com/company/adfastones/", "https://www.threads.com/@adfastones", "https://linktr.ee/adfastones"],

  /** Commercial terms quoted across the site and by the assistant. */
  terms: {
    deposit: "50% to start, 50% on launch",
    carePlanNotice: "30 days",
    payment: "bank transfer in rupiah for clients in Indonesia, or in US dollars as stated on the invoice for clients abroad",
  },
} as const;

export const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#process", label: "Process" },
  { href: "/#pricing", label: "Packages" },
  { href: "/#about", label: "About" },
  { href: "/#faq", label: "FAQ" },
] as const;

type Lang = "en" | "id";

/** The parts of `site` that change with the page language. English matches `site` above. */
export const siteText = {
  en: {
    tagline: site.tagline,
    description: site.description,
    /** What search results show under the title: short enough not to be cut off. */
    metaDescription: "Websites, AI chatbots, data analytics & dashboards, workflow optimization and AI content for posts for every type of business. Published prices, live in days.",
    base: site.base,
    languages: site.languages,
    deposit: site.terms.deposit,
    payment: site.terms.payment,
    carePlanNotice: site.terms.carePlanNotice,
    fallbackLabel: site.contact.fallbackLabel,
    nav: nav.map((item) => ({ href: item.href, label: item.label })),
  },
  id: {
    tagline: "Teknologi digital yang benar-benar menghasilkan.",
    description: `${COMPANY_NAME} (${COMPANY_EXPANSION}) adalah studio dua orang yang mengerjakan website, chatbot AI, data analytics & dashboard, workflow optimization, dan AI Content untuk semua jenis bisnis dan perusahaan. Scope jelas, harga disepakati di awal, selesai dalam hitungan hari.`,
    metaDescription: "Jasa web, aplikasi, chatbot AI, data analytics & dashboard, dan AI Content untuk usaha di Bekasi, Cirebon, dan seluruh Indonesia. Harga tertera.",
    base: "Bekasi, Jawa Barat, Indonesia",
    languages: "Bahasa Indonesia dan Inggris",
    deposit: "50% di awal, 50% saat launch",
    payment: "transfer bank dalam rupiah untuk klien di Indonesia, atau dalam dolar AS sesuai invoice untuk klien di luar negeri",
    carePlanNotice: "30 hari",
    fallbackLabel: "Kirim brief ke kami",
    nav: [
      { href: "/#services", label: "Layanan" },
      { href: "/#work", label: "Karya" },
      { href: "/#process", label: "Alur kerja" },
      { href: "/#pricing", label: "Paket" },
      { href: "/#about", label: "Tentang" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
} satisfies Record<Lang, unknown>;

export function siteFor(lang: Lang) {
  return siteText[lang];
}

/** The founding date the way people write it: "22 December 2026" or "22 Desember 2026". */
export function foundedDate(lang: Lang = "en"): string {
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(site.foundedOn));
}

export type ContactChannel = {
  kind: "email" | "whatsapp" | "fallback";
  label: string;
  value: string;
  href: string;
};

const whatsappHello: Record<Lang, string> = {
  en: `Hello ${COMPANY_NAME}, I found you on adfastones.com and would like to ask about a project.`,
  id: `Halo ${COMPANY_NAME}, saya dari adfastones.com dan mau tanya soal proyek.`,
};

/** Opens a chat with the studio, with the first message already typed. Empty while no number is set. */
export function whatsappLink(lang: Lang = "en", message: string = whatsappHello[lang]): string {
  const { whatsapp } = site.contact;
  return whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` : "";
}

/** The number the way people read it: "+62 851-2162-1133". */
export function whatsappDisplay(): string {
  return site.contact.whatsapp.replace(/^62(\d{3})(\d{4})(\d+)$/, "+62 $1-$2-$3");
}

/** The channels that are actually configured, in the order they should be offered. */
export function contactChannels(lang: Lang = "en"): ContactChannel[] {
  const { email, whatsapp, fallbackUrl } = site.contact;
  const fallbackLabel = siteText[lang].fallbackLabel;
  const channels: ContactChannel[] = [];
  if (whatsapp) {
    channels.push({ kind: "whatsapp", label: "WhatsApp", value: whatsappDisplay(), href: whatsappLink(lang) });
  }
  if (email) {
    channels.push({ kind: "email", label: "Email", value: email, href: `mailto:${email}` });
  }
  if (channels.length === 0) {
    channels.push({ kind: "fallback", label: fallbackLabel, value: new URL(fallbackUrl).hostname, href: fallbackUrl });
  }
  return channels;
}
