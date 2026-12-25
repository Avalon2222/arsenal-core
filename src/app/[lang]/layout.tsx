import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { Chat } from "@/components/Chat";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LangPicker } from "@/components/LangPicker";
import { LangProvider } from "@/components/LangProvider";
import { InPageLinks } from "@/components/InPageLinks";
import { Reveal } from "@/components/Reveal";
import { SearchPalette } from "@/components/Search";
import { servicesFor } from "@/content/services";
import { site, siteFor } from "@/content/site";
import { htmlLang, isLang, LANGS, localize, ogLocale } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { languageAlternates, shareImages } from "@/lib/meta";
import "../globals.css";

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
  en: "Websites, AI chatbots and dashboards for small businesses",
  id: "Website, chatbot AI, dan dashboard untuk bisnis kecil",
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
    description: text.description,
    applicationName: site.name,
    alternates: { canonical: localize(lang, "/"), languages: languageAlternates("/") },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} · ${text.tagline}`,
      description: text.description,
      url: localize(lang, "/"),
      locale: ogLocale[lang],
      alternateLocale: [ogLocale[lang === "en" ? "id" : "en"]],
      images: shareImages(lang),
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} · ${text.tagline}`,
      description: text.description,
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
        foundingDate: site.foundedOn,
        areaServed: "Worldwide",
        address: { "@type": "PostalAddress", addressCountry: "ID" },
        knowsLanguage: ["en", "id"],
        ...(site.contact.email ? { email: site.contact.email } : {}),
        sameAs: site.social.map((profile) => profile.href),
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

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: value } = await params;
  if (!isLang(value)) notFound();
  const lang = value;
  return (
    <html lang={htmlLang[lang]} data-scroll-behavior="smooth" className={`${sans.variable} ${serif.variable} ${mono.variable} ${monogram.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization(lang)).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <LangProvider lang={lang}>
          <a className="skip" href="#main">
            {lang === "id" ? "Langsung ke konten" : "Skip to content"}
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Chat />
          <SearchPalette />
          <Reveal />
          <InPageLinks />
          <LangPicker />
        </LangProvider>
      </body>
    </html>
  );
}
