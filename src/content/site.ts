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

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: COMPANY_NAME,
  expansion: COMPANY_EXPANSION,
  initials: COMPANY_INITIALS,
  url: resolveSiteUrl(),
  tagline: "Digital tools that earn their keep.",
  description: `${COMPANY_NAME} (${COMPANY_EXPANSION}) is a two-person studio that builds websites, AI chatbots, data dashboards and automations for small businesses. Fixed scope, fixed price, delivered in days.`,
  base: "Indonesia",
  languages: "English and Bahasa Indonesia",
  founded: 2026,

  /**
   * Contact channels. Leave a channel empty to hide it everywhere.
   *   email     a plain address, e.g. "hello@example.com"
   *   whatsapp  digits only with the country code, e.g. "6281234567890"
   * While both are empty, contact buttons fall back to `fallbackUrl`.
   */
  contact: {
    email: "adammucoffa@gmail.com",
    whatsapp: "",
    fallbackUrl: "https://adfa-stones.vercel.app/#contact",
    fallbackLabel: "Send us a brief",
  },

  /** Commercial terms quoted across the site and by the assistant. */
  terms: {
    deposit: "50% to start, 50% on launch",
    carePlanNotice: "30 days",
    payment: "bank transfer in IDR",
  },
} as const;

export const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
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
    description: `${COMPANY_NAME} (${COMPANY_EXPANSION}) adalah studio dua orang yang membuat website, chatbot AI, dashboard data, dan otomasi untuk bisnis kecil. Scope jelas, harga tetap, selesai dalam hitungan hari.`,
    base: "Indonesia",
    languages: "Bahasa Indonesia dan Inggris",
    deposit: "50% di awal, 50% saat launch",
    payment: "transfer bank dalam rupiah",
    carePlanNotice: "30 hari",
    fallbackLabel: "Kirim brief ke kami",
    nav: [
      { href: "/#services", label: "Layanan" },
      { href: "/#work", label: "Karya" },
      { href: "/#pricing", label: "Paket" },
      { href: "/#about", label: "Tentang" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
} satisfies Record<Lang, unknown>;

export function siteFor(lang: Lang) {
  return siteText[lang];
}

export type ContactChannel = {
  kind: "email" | "whatsapp" | "fallback";
  label: string;
  value: string;
  href: string;
};

/** The channels that are actually configured, in the order they should be offered. */
export function contactChannels(lang: Lang = "en"): ContactChannel[] {
  const { email, whatsapp, fallbackUrl } = site.contact;
  const fallbackLabel = siteText[lang].fallbackLabel;
  const channels: ContactChannel[] = [];
  if (whatsapp) {
    channels.push({ kind: "whatsapp", label: "WhatsApp", value: `+${whatsapp}`, href: `https://wa.me/${whatsapp}` });
  }
  if (email) {
    channels.push({ kind: "email", label: "Email", value: email, href: `mailto:${email}` });
  }
  if (channels.length === 0) {
    channels.push({ kind: "fallback", label: fallbackLabel, value: new URL(fallbackUrl).hostname, href: fallbackUrl });
  }
  return channels;
}
