import { Link } from "./Link";
import { LEGAL_PAGES, legalDoc } from "@/content/legal";
import { bekasiPages, bekasiPath, bekasiText } from "@/content/bekasi";
import { localPages, localPath, localText } from "@/content/local";
import { ARTICLES_ROOT } from "@/content/articles";
import { brandPath, brands } from "@/content/brands";
import { nichePath, nicheText } from "@/content/niche";
import { servicesFor } from "@/content/services";
import { contactChannels, foundedDate, site, siteFor } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { AccountLink } from "./AccountLink";
import { Monogram } from "./Monogram";
import { SocialLinks } from "./SocialLinks";
import "./legal/legal.css";

const text = {
  en: {
    home: "home",
    blurb: "Websites, AI chatbots, dashboards and automations for every type of business and company. Clear scope, a price agreed upfront, delivered in days.",
    services: "Services",
    studio: "Studio",
    work: "Work",
    pricing: "Packages",
    flow: "How it works",
    about: "About",
    profile: "Studio profile",
    contact: "Contact",
    legal: "Legal",
    local: "Cirebon and nearby",
    articles: "Articles",
    bekasi: "Web developer in Bekasi",
    localAll: "Web developer in Cirebon",
    group: "The ADFA group",
    touch: "Get in touch",
    brief: "Send a project brief",
    based: "Based in",
    founded: "Founded",
    rights: "All rights reserved.",
    built: "Designed and built in-house. No third-party trackers, no advertising cookies.",
  },
  id: {
    home: "beranda",
    blurb: "Website, chatbot AI, dashboard, dan otomasi untuk semua jenis bisnis dan perusahaan. Scope jelas, harga disepakati di awal, selesai dalam hitungan hari.",
    services: "Layanan",
    studio: "Studio",
    work: "Karya",
    pricing: "Paket",
    flow: "Cara kerja",
    about: "Tentang",
    profile: "Profil studio",
    contact: "Kontak",
    legal: "Legal",
    local: "Cirebon dan sekitarnya",
    articles: "Artikel",
    bekasi: "Website developer Bekasi",
    localAll: "Web developer Cirebon",
    group: "Grup ADFA",
    touch: "Hubungi kami",
    brief: "Kirim brief proyek",
    based: "Berbasis di",
    founded: "Berdiri sejak",
    rights: "Hak cipta dilindungi.",
    built: "Didesain dan dibangun sendiri. Tanpa tracker pihak ketiga, tanpa cookie iklan.",
  },
};

export async function Footer() {
  const lang = await getLang();
  const t = text[lang];
  const to = (path: string) => localize(lang, path);
  const channels = contactChannels(lang);
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="brand" href={to("/")} aria-label={`${site.name}, ${t.home}`}>
              <Monogram />
              <span className="brand-name">{site.name}</span>
            </Link>
            <p className="foot-expansion">{site.expansion}</p>
            <p>{t.blurb}</p>
          </div>
          <nav aria-labelledby="foot-services">
            <h2 id="foot-services">{t.services}</h2>
            <ul>
              {servicesFor(lang).map((service) => (
                <li key={service.slug}>
                  <Link href={to(`/services/${service.slug}`)}>{service.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="foot-studio">
            <h2 id="foot-studio">{t.studio}</h2>
            <ul>
              <li>
                <Link href={to("/#work")}>{t.work}</Link>
              </li>
              <li>
                <Link href={to("/#pricing")}>{t.pricing}</Link>
              </li>
              <li>
                <Link href={to("/how-it-works")}>{t.flow}</Link>
              </li>
              <li>
                <Link href={to("/#about")}>{t.about}</Link>
              </li>
              <li>
                <Link href={to("/profile")}>{t.profile}</Link>
              </li>
              <li>
                <Link href={to("/#contact")}>{t.contact}</Link>
              </li>
              <li>
                <AccountLink />
              </li>
            </ul>
          </nav>
          <div>
            <h2>{t.touch}</h2>
            <ul>
              <li>
                <Link href={to("/brief")}>{t.brief}</Link>
              </li>
              {channels.map((channel) => (
                <li key={channel.kind}>
                  <a href={channel.href} {...(channel.kind === "email" ? {} : { target: "_blank", rel: "noopener" })}>
                    {channel.kind === "fallback" ? channel.label : channel.value}
                  </a>
                </li>
              ))}
              <li>
                {t.based} {siteFor(lang).base}
              </li>
            </ul>
            <SocialLinks />
          </div>
        </div>
        <div className="foot-base">
          <nav aria-label="Bekasi">
            <ul className="foot-legal">
              {bekasiPages.map((page) => (
                <li key={page.slug}>
                  <Link href={to(bekasiPath(page.slug))}>{page.slug ? `${bekasiText(lang, page.slug).crumb}${page.service && page.areas.includes("Kota Bekasi") ? " Bekasi" : ""}` : t.bekasi}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.local}>
            <ul className="foot-legal">
              {localPages.map((page) => (
                <li key={page.slug}>
                  <Link href={to(localPath(page.slug))}>{page.slug ? `${localText(lang, page.slug).crumb}${page.service ? " Cirebon" : ""}` : t.localAll}</Link>
                </li>
              ))}
              {["", "biaya"].map((slug) => (
                <li key={slug}>
                  <Link href={to(nichePath(slug))}>{nicheText(lang, slug).crumb}</Link>
                </li>
              ))}
              <li>
                <Link href={to(ARTICLES_ROOT)}>{t.articles}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={t.group}>
            <ul className="foot-legal">
              {brands.map((brand) => (
                <li key={brand.slug}>
                  <Link href={to(brandPath(brand.slug))}>{brand.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.legal}>
            <ul className="foot-legal">
              {LEGAL_PAGES.map((page) => (
                <li key={page.key}>
                  <Link href={to(page.path)}>{legalDoc(page.key, lang).title}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>
            © {new Date().getFullYear()} {site.name}. {t.founded} <time dateTime={site.foundedOn}>{foundedDate(lang)}</time>. {t.rights}
          </p>
          <p>{t.built}</p>
        </div>
      </div>
    </footer>
  );
}
