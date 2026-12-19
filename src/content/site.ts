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
    email: "",
    whatsapp: "",
    fallbackUrl: "https://adammucoffa.com/#contact",
    fallbackLabel: "Message the founder",
  },

  /** Commercial terms quoted across the site and by the assistant. */
  terms: {
    deposit: "50% to start, 50% on launch",
    carePlanNotice: "30 days",
    payment: "bank transfer in IDR",
  },
} as const;

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const;

export type ContactChannel = {
  kind: "email" | "whatsapp" | "fallback";
  label: string;
  value: string;
  href: string;
};

/** The channels that are actually configured, in the order they should be offered. */
export function contactChannels(): ContactChannel[] {
  const { email, whatsapp, fallbackUrl, fallbackLabel } = site.contact;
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
