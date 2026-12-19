import Link from "next/link";
import type { Package, Service } from "@/content/services";
import { carePlansFor, projectServicesFor } from "@/content/services";
import { formatPrice } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: {
    caption: "Starting prices for each service, by package",
    service: "Service",
    careNote: "Per month, cancel any time",
    plan: "plan",
    note: "Project prices are one-off and start from the figure shown. Care plans are per month. All prices in Indonesian rupiah.",
    flag: "Most chosen",
    perMonth: "Per month",
    from: "From",
    month: " / month",
    choose: "Choose",
  },
  id: {
    caption: "Harga mulai dari tiap layanan, per paket",
    service: "Layanan",
    careNote: "Per bulan, bisa berhenti kapan saja",
    plan: "",
    note: "Harga proyek dibayar sekali dan dimulai dari angka yang tertera. Paket perawatan dibayar per bulan. Semua harga dalam rupiah.",
    flag: "Paling dipilih",
    perMonth: "Per bulan",
    from: "Mulai",
    month: " / bulan",
    choose: "Pilih",
  },
};

/** Every service against the three tiers, with care plans as the last row. */
export async function PricingMatrix() {
  const lang = await getLang();
  const t = text[lang];
  const projectServices = projectServicesFor(lang);
  const carePlans = carePlansFor(lang);
  const tiers = ["Starter", "Growth", "Pro"];
  return (
    <div className="reveal">
      <table className="matrix">
        <caption className="sr">{t.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.service}</th>
            {tiers.map((tier, index) => (
              <th key={tier} scope="col" className={index === 1 ? "is-featured" : undefined}>
                {tier}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {projectServices.map((service) => (
            <tr key={service.slug}>
              <th scope="row">
                <Link href={localize(lang, `/services/${service.slug}`)}>
                  <span>{service.name}</span>
                  <small>{service.timeline}</small>
                </Link>
              </th>
              {service.packages.map((pack, index) => (
                <td key={pack.tier} data-tier={tiers[index]} className={index === 1 ? "is-featured" : undefined}>
                  <div>
                    <b>{formatPrice(lang, pack.price)}</b>
                    <span>{pack.name}</span>
                  </div>
                </td>
              ))}
            </tr>
          ))}
          <tr className="row-care">
            <th scope="row">
              <Link href={localize(lang, `/services/${carePlans.slug}`)}>
                <span>{carePlans.name}</span>
                <small>{t.careNote}</small>
              </Link>
            </th>
            {carePlans.packages.map((pack, index) => (
              <td key={pack.tier} data-tier={pack.label} className={index === 1 ? "is-featured" : undefined}>
                <div>
                  <b>{formatPrice(lang, pack.price)}</b>
                  <span>{lang === "id" ? `Paket ${pack.label}` : `${pack.label} ${t.plan}`}</span>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="pack-note">{t.note}</p>
    </div>
  );
}

export async function PackageCard({ service, pack }: { service: Service; pack: Package }) {
  const lang = await getLang();
  const t = text[lang];
  const monthly = service.billing === "monthly";
  return (
    <article className={`pack${pack.featured ? " featured" : ""}`}>
      {pack.featured ? <span className="pack-flag">{t.flag}</span> : null}
      <p className="pack-tier">{pack.label}</p>
      <h3>{pack.name}</h3>
      <p className="pack-for">{pack.bestFor}</p>
      <div className="pack-price">
        <small>{monthly ? t.perMonth : t.from}</small>
        <b>
          {formatPrice(lang, pack.price)}
          {monthly ? <span>{t.month}</span> : null}
        </b>
        <p className="pack-meta">
          <Icon name="clock" />
          {pack.meta}
        </p>
      </div>
      <ul className="checks">
        {pack.features.map((feature) => (
          <li key={feature}>
            <Icon name="check" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link
        className={`btn btn-block${pack.featured ? " btn-primary" : ""}`}
        href={localize(lang, `/?service=${service.slug}&package=${pack.tier}#contact`)}
        aria-label={`${t.choose} ${pack.label}: ${pack.name}`}
      >
        {t.choose} {pack.label}
        <Icon name="arrow" className="ic-move" />
      </Link>
    </article>
  );
}

export function PackageCards({ service }: { service: Service }) {
  return (
    <div className="packs">
      {service.packages.map((pack) => (
        <PackageCard key={pack.tier} service={service} pack={pack} />
      ))}
    </div>
  );
}
