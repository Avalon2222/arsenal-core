import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/Analytics";
import { LangProvider } from "@/components/LangProvider";
import { Press } from "@/components/Press";
import { BUNDLES, currencyOf, formatMoney, SINGLE } from "@/content/pricing";
import { servicesFor } from "@/content/services";
import { site, siteFor } from "@/content/site";
import { foundersFor } from "@/content/team";
import { htmlLang, isLang, LANGS, localize, ogLocale } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { shareImages } from "@/lib/meta";
import "../globals.css";
import "../touch.css";

const sans = localFont({ src: "../../fonts/inter.woff2", variable: "--font-sans", weight: "100 900", display: "swap" });
const serif = localFont({
  src: [
    { path: "../../fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});
const mono = localFont({ src: "../../fonts/jetbrains-mono.woff2", variable: "--font-mono", weight: "100 800", display: "swap", preload: false });
const monogram = localFont({ src: "../../fonts/monogram.woff2", variable: "--font-monogram", weight: "600", display: "swap" });

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const titles: Record<Lang, string> = {
  en: "Websites, AI Chatbots & Data Dashboards",
  id: "Jasa Website & Chatbot AI Bekasi, Cirebon",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang: value } = await params;
  const lang: Lang = isLang(value) ? value : "en";
  const text = siteFor(lang);
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} · ${titles[lang]}`,
      template: `%s · ${site.name}`,
    },
    description: text.metaDescription,
    applicationName: site.name,
    // No canonical here: every page names its own, so the sign-in pages and the 404 never claim to be the home page.
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} · ${text.tagline}`,
      description: text.metaDescription,
      url: localize(lang, "/"),
      locale: ogLocale[lang],
      alternateLocale: [ogLocale[lang === "en" ? "id" : "en"]],
      images: shareImages(lang),
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} · ${text.tagline}`,
      description: text.metaDescription,
      images: shareImages(lang),
    },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
    formatDetection: { telephone: false, date: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#070a12",
  colorScheme: "dark",
};

function organization(lang: Lang) {
  const text = siteFor(lang);
  const currency = currencyOf(lang);
  const prices = [...Object.values(SINGLE), ...BUNDLES.map((bundle) => bundle.price)].map((price) => price[currency].launch);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: ["en", "id"],
        publisher: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${site.url}/#organization`,
        name: site.name,
        alternateName: site.expansion,
        url: site.url,
        description: text.description,
        slogan: text.tagline,
        logo: { "@type": "ImageObject", url: `${site.url}/logo.png`, width: 512, height: 512 },
        image: shareImages(lang).map((image) => `${site.url}${image.url}`),
        priceRange: `${formatMoney(Math.min(...prices), currency, lang)} - ${formatMoney(Math.max(...prices), currency, lang)}`,
        founder: foundersFor(lang).map((founder) => ({ "@type": "Person", name: founder.name, jobTitle: founder.role, sameAs: founder.links.map((link) => link.href) })),
        foundingDate: site.foundedOn,
        areaServed: [
          ...["Bekasi", "Jakarta", "Karawang", "Depok", "Bogor", "Cirebon"].map((name) => ({ "@type": "City", name })),
          { "@type": "AdministrativeArea", name: lang === "id" ? "Jawa Barat" : "West Java" },
          { "@type": "Country", name: "Indonesia" },
          "Worldwide",
        ],
        address: { "@type": "PostalAddress", addressLocality: "Bekasi", addressRegion: "Jawa Barat", addressCountry: "ID" },
        knowsLanguage: ["en", "id"],
        ...(site.contact.email ? { email: site.contact.email } : {}),
        ...(site.contact.whatsapp
          ? {
              telephone: `+${site.contact.whatsapp}`,
              contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: `+${site.contact.whatsapp}`, url: `https://wa.me/${site.contact.whatsapp}`, availableLanguage: ["en", "id"] },
            }
          : {}),
        sameAs: [...site.social.map((profile) => profile.href), ...site.profiles],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: lang === "id" ? "Layanan" : "Services",
          itemListElement: servicesFor(lang).map((service) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: service.name, description: service.summary, url: `${site.url}${localize(lang, `/services/${service.slug}`)}` },
          })),
        },
      },
    ],
  };
}

/** Runs before the first paint: marks that scripts work, and notes a visitor who scrolls before the page is ready (see lib/landing.ts). */
const EARLY = 'document.documentElement.classList.add("js");["wheel","touchmove","keydown","pointerdown"].forEach(function(n){addEventListener(n,function(){window.adfaMoved=true},{once:true,passive:true,capture:true})})';

/** The document shell shared by the public site and the dashboard: fonts, metadata, language. */
export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: value } = await params;
  if (!isLang(value)) notFound();
  const lang = value;
  return (
    <html lang={htmlLang[lang]} className={`${sans.variable} ${serif.variable} ${mono.variable} ${monogram.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EARLY }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization(lang)).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <LangProvider lang={lang}>
          {children}
          <Analytics />
          <Press />
        </LangProvider>
      </body>
    </html>
  );
}
