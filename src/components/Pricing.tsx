import { Link } from "./Link";
import type { Package, Service } from "@/content/services";
import { isPostPack, projectServicesFor } from "@/content/services";
import { BUNDLES, bundleSaving, CARE_YEAR, discountOf, launchOf, NOTHING, pricingFor, SINGLE } from "@/content/pricing";
import { site } from "@/content/site";
import type { Price as PriceOf } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { CurrencySwitch, Price, PriceText } from "./Currency";
import { Deal, LaunchTicket } from "./Deal";
import { Icon } from "./Icon";
import { PackAsk } from "./PackAsk";

const text = {
  en: {
    build: "Build this package",
    customise: "Customise",
    addToPackage: "Add to my package",
    choose: "Choose this",
    brief: "Start with this in a brief",
    ask: "Ask on WhatsApp",
    includes: "Base scope of",
    seeService: "See",
    period: { once: "one-time", month: "per month", year: "per year" },
    about: "about",
    groups: { video: "Videos for Reels and TikTok", posts: "Posts for your feed" },
  },
  id: {
    build: "Susun paket ini",
    customise: "Sesuaikan",
    addToPackage: "Tambah ke paket saya",
    choose: "Pilih ini",
    brief: "Mulai brief dengan ini",
    ask: "Tanya di WhatsApp",
    includes: "Scope dasar",
    seeService: "Lihat",
    period: { once: "sekali bayar", month: "per bulan", year: "per tahun" },
    about: "soal",
    groups: { video: "Video untuk Reels dan TikTok", posts: "Postingan untuk feed" },
  },
};

type PriceTagProps = {
  lang: Lang;
  price: PriceOf;
  period: Package["period"];
  label?: string;
  note?: string;
  size?: "lg" | "md";
  /** Set when the higher figure is not our regular price but another way to pay. */
  wasLabel?: string;
};

/** The price block of a card: a discount in full when there is one, otherwise the plain price. */
export function PriceTag({ lang, price, period, label, note, size = "md", wasLabel }: PriceTagProps) {
  const t = text[lang];
  const p = pricingFor(lang);
  const above = label ?? p.from;
  const large = size === "lg";
  return (
    <div className="pack-price">
      {discountOf(price.IDR) ? (
        <>
          <Deal lang={lang} price={price} size={size} roll={large} label={large ? `${above} · ${t.period[period]}` : above} period={large ? undefined : t.period[period]} wasLabel={wasLabel} />
          {wasLabel ? null : <p className="pack-launch-line">{p.launch}</p>}
        </>
      ) : (
        <>
          <small>{above}</small>
          <b>
            <Price of={launchOf(price)} /> <span>{t.period[period]}</span>
          </b>
        </>
      )}
      {note ? (
        <p className="pack-meta">
          <Icon name="check" />
          <PriceText>{note}</PriceText>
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
      <b className="pack-free">
        <Price of={NOTHING} />
      </b>
      {note ? (
        <p className="pack-meta">
          <Icon name="check" />
          <PriceText>{note}</PriceText>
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
      <CurrencySwitch />
      <LaunchTicket lang={lang} />
      <div className="packs packs-bundles">
        {BUNDLES.map((bundle) => {
          const words = p.bundles[bundle.id];
          return (
            <article key={bundle.id} className={`pack${bundle.featured ? " featured" : ""}`} id={`bundle-${bundle.id}`}>
              {bundle.featured ? <span className="pack-flag">{p.recommended}</span> : null}
              <p className="pack-tier">{words.tagline}</p>
              <h3>{words.name}</h3>
              <p className="pack-for">{words.bestFor}</p>
              <PriceTag lang={lang} price={bundle.price} period="once" size="lg" />
              <p className="pack-vs">
                <b>
                  <Price of={{ IDR: bundleSaving(bundle, "IDR"), USD: bundleSaving(bundle, "USD") }} />
                </b>{" "}
                {p.vsSingles}
              </p>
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
              <p className="pack-subs">
                <Link className="pack-sub" href={localize(lang, `/?package=${bundle.id}#contact`)}>
                  {t.brief}
                </Link>
                {site.contact.whatsapp ? <PackAsk bundle={bundle.id} label={t.ask} /> : null}
              </p>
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
  if (service.billing === "unit") return isPostPack(pack) ? `/build?posts=${pack.id.slice(6)}` : `/build?video=${pack.id}`;
  if (service.billing === "plan") return `/build?social=${pack.id}x1`;
  return `/build?services=${service.slug}`;
}

export async function PackageCard({ service, pack }: { service: Service; pack: Package }) {
  const lang = await getLang();
  const t = text[lang];
  const p = pricingFor(lang);
  const project = service.billing === "project";
  // The yearly plan has no regular price of its own; its saving is measured against a year paid monthly.
  const yearly = service.billing === "monthly" && pack.id === "yearly" && pack.price;
  return (
    <article className={`pack${pack.featured ? " featured" : ""}`} id={`pack-${service.slug}-${pack.id}`}>
      {pack.featured ? <span className="pack-flag">{p.recommended}</span> : null}
      <p className="pack-tier">{pack.label}</p>
      <h3>{pack.name}</h3>
      <p className="pack-for">{pack.bestFor}</p>
      {yearly ? (
        <PriceTag lang={lang} price={CARE_YEAR} period="year" label={p.paidOnce} note={pack.priceNote} wasLabel={p.paidMonthly} />
      ) : pack.price ? (
        <PriceTag lang={lang} price={pack.price} period={pack.period} label={pack.label} note={pack.priceNote ?? pack.meta} />
      ) : (
        <FreeTag lang={lang} note={pack.priceNote} />
      )}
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

/**
 * Every option of a service. AI Content sells two things, so its videos and its posts each get a row of their own.
 * @param note who each currency is for; left out where the page has already said it.
 * @param videosOnly for a page that is about videos alone
 */
export async function PackageCards({ service, note = false, videosOnly = false }: { service: Service; note?: boolean; videosOnly?: boolean }) {
  const t = text[await getLang()];
  const videos = service.packages.filter((pack) => !isPostPack(pack));
  const posts = videosOnly ? [] : service.packages.filter(isPostPack);
  const row = (packs: Package[]) => (
    <div className={`packs${packs.length === 2 ? " packs-2" : ""}`}>
      {packs.map((pack) => (
        <PackageCard key={pack.id} service={service} pack={pack} />
      ))}
    </div>
  );
  return (
    <div>
      <CurrencySwitch note={note} />
      {posts.length ? (
        <>
          <p className="label pack-group">{t.groups.video}</p>
          {row(videos)}
          <p className="label pack-group" id="posts">
            {t.groups.posts}
          </p>
          {row(posts)}
        </>
      ) : (
        row(videos)
      )}
    </div>
  );
}

/** One compact card per project service, for buying a single service on its own. */
export async function SingleServices() {
  const lang = await getLang();
  const t = text[lang];
  const services = projectServicesFor(lang);
  return (
    <div className="reveal">
      <CurrencySwitch note={false} />
      <div className="packs packs-4">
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
    </div>
  );
}
