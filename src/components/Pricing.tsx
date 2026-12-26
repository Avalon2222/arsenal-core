import { Link } from "./Link";
import type { Package, Service } from "@/content/services";
import { projectServicesFor } from "@/content/services";
import { BUNDLES, formatIdr, pricingFor, SINGLE } from "@/content/pricing";
import type { Money } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: {
    flag: "Most chosen",
    build: "Build this package",
    customise: "Customise",
    addToPackage: "Add to my package",
    choose: "Choose this",
    brief: "Start with this in a brief",
    includes: "Base scope of",
    seeService: "See",
    period: { once: "one-time", month: "per month", year: "per year" },
    about: "about",
  },
  id: {
    flag: "Paling dipilih",
    build: "Susun paket ini",
    customise: "Sesuaikan",
    addToPackage: "Tambah ke paket saya",
    choose: "Pilih ini",
    brief: "Mulai brief dengan ini",
    includes: "Scope dasar",
    seeService: "Lihat",
    period: { once: "sekali bayar", month: "per bulan", year: "per tahun" },
    about: "soal",
  },
};

/** The price block of a card: the regular price crossed out, the launch price large, the period small. */
export function PriceTag({ lang, price, period, label, note, launch = true }: { lang: Lang; price: Money; period: Package["period"]; label?: string; note?: string; launch?: boolean }) {
  const t = text[lang];
  const p = pricingFor(lang);
  const discounted = launch && price.launch < price.regular;
  return (
    <div className="pack-price">
      <small>{label ?? p.from}</small>
      {discounted ? (
        <s className="pack-was" aria-label={`${p.regular}: ${formatIdr(price.regular, lang)}`}>
          {formatIdr(price.regular, lang)}
        </s>
      ) : null}
      <b>
        {formatIdr(discounted ? price.launch : price.regular, lang)} <span>{t.period[period]}</span>
      </b>
      {discounted ? <em className="pack-launch">{p.launch}</em> : null}
      {note ? (
        <p className="pack-meta">
          <Icon name="check" />
          {note}
        </p>
      ) : null}
    </div>
  );
}

/** For a package without a price of its own: pay as you go. */
function FreeTag({ lang, note }: { lang: Lang; note?: string }) {
  const p = pricingFor(lang);
  return (
    <div className="pack-price">
      <small>{p.summary.care}</small>
      <b className="pack-free">{formatIdr(0, lang)}</b>
      {note ? (
        <p className="pack-meta">
          <Icon name="check" />
          {note}
        </p>
      ) : null}
    </div>
  );
}

/** The three packages: Foundation, Pillar and Keystone, each priced and listing what it holds. */
export async function Bundles() {
  const lang = await getLang();
  const t = text[lang];
  const p = pricingFor(lang);
  const services = projectServicesFor(lang);
  return (
    <div className="reveal">
      <div className="packs">
        {BUNDLES.map((bundle) => {
          const words = p.bundles[bundle.id];
          return (
            <article key={bundle.id} className={`pack${bundle.featured ? " featured" : ""}`} id={`bundle-${bundle.id}`}>
              {bundle.featured ? <span className="pack-flag">{t.flag}</span> : null}
              <p className="pack-tier">{words.tagline}</p>
              <h3>{words.name}</h3>
              <p className="pack-for">{words.bestFor}</p>
              <PriceTag lang={lang} price={bundle.price} period="once" />
              <ul className="checks tier-checks">
                {bundle.services.map((slug) => {
                  const service = services.find((item) => item.slug === slug);
                  if (!service) return null;
                  return (
                    <li key={slug}>
                      <Icon name="check" />
                      <span>
                        <Link href={localize(lang, `/services/${service.slug}`)}>{service.shortName}</Link> {service.packages[0]?.name.toLowerCase()}
                      </span>
                    </li>
                  );
                })}
                {p.bundleIncludes.map((item) => (
                  <li key={item} className="tier-plain">
                    <Icon name="check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link className={`btn btn-block${bundle.featured ? " btn-primary" : ""}`} href={localize(lang, `/build?bundle=${bundle.id}`)} aria-label={`${t.build}: ${words.name}`}>
                {t.build}
                <Icon name="arrow" className="ic-move" />
              </Link>
              <Link className="pack-sub" href={localize(lang, `/?package=${bundle.id}#contact`)}>
                {t.brief}
              </Link>
            </article>
          );
        })}
      </div>
      <p className="pack-note">
        {p.launchNote} {p.thirdParty}
      </p>
    </div>
  );
}

/** Where a package card sends a visitor: the builder, with that choice already made. */
function buildHref(service: Service, pack: Package): string {
  if (service.billing === "monthly") return `/build?care=${pack.id}`;
  if (service.billing === "unit") return `/build?video=${pack.id}`;
  return `/build?services=${service.slug}`;
}

export async function PackageCard({ service, pack }: { service: Service; pack: Package }) {
  const lang = await getLang();
  const t = text[lang];
  const project = service.billing === "project";
  return (
    <article className={`pack${pack.featured ? " featured" : ""}`} id={`pack-${service.slug}-${pack.id}`}>
      {pack.featured ? <span className="pack-flag">{t.flag}</span> : null}
      <p className="pack-tier">{pack.label}</p>
      <h3>{pack.name}</h3>
      <p className="pack-for">{pack.bestFor}</p>
      {pack.price ? <PriceTag lang={lang} price={pack.price} period={pack.period} label={pack.label} note={pack.priceNote ?? pack.meta} /> : <FreeTag lang={lang} note={pack.priceNote} />}
      <ul className="checks">
        {pack.features.map((feature) => (
          <li key={feature}>
            <Icon name="check" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link className={`btn btn-block${pack.featured ? " btn-primary" : ""}`} href={localize(lang, buildHref(service, pack))} aria-label={`${project ? t.addToPackage : t.choose}: ${pack.name}`}>
        {project ? t.addToPackage : t.choose}
        <Icon name="arrow" className="ic-move" />
      </Link>
    </article>
  );
}

export function PackageCards({ service }: { service: Service }) {
  return (
    <div className={`packs${service.packages.length === 2 ? " packs-2" : ""}`}>
      {service.packages.map((pack) => (
        <PackageCard key={pack.id} service={service} pack={pack} />
      ))}
    </div>
  );
}

/** One compact card per project service, for buying a single service on its own. */
export async function SingleServices() {
  const lang = await getLang();
  const t = text[lang];
  const services = projectServicesFor(lang);
  return (
    <div className="packs packs-4 reveal">
      {services.map((service) => {
        const pack = service.packages[0]!;
        const price = SINGLE[service.slug as keyof typeof SINGLE] ?? pack.price!;
        return (
          <article key={service.slug} className="pack pack-single" id={`single-${service.slug}`}>
            <p className="pack-tier">
              <Icon name={service.icon} /> {service.shortName}
            </p>
            <h3>{pack.name}</h3>
            <p className="pack-for">{pack.bestFor}</p>
            <PriceTag lang={lang} price={price} period="once" note={pack.meta} />
            <ul className="checks">
              {pack.features.slice(0, 4).map((feature) => (
                <li key={feature}>
                  <Icon name="check" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link className="btn btn-block" href={localize(lang, `/build?services=${service.slug}`)} aria-label={`${t.addToPackage}: ${service.shortName}`}>
              {t.addToPackage}
              <Icon name="arrow" className="ic-move" />
            </Link>
            <Link className="pack-sub" href={localize(lang, `/services/${service.slug}`)}>
              {t.seeService} {service.name}
            </Link>
          </article>
        );
      })}
    </div>
  );
}
