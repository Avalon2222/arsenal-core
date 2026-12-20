import Link from "next/link";
import type { Package, Service } from "@/content/services";
import { carePlansFor, projectServicesFor } from "@/content/services";
import { formatPrice } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: {
    tiers: [
      { name: "Get started", text: "One clear problem, solved fast. The quickest way to go live." },
      { name: "The full setup", text: "What most running businesses need, without the extras they don't." },
      { name: "Built around you", text: "Connected to the rest of your operation and ready to scale." },
    ],
    oneOff: "One-off, per service",
    note: "Project prices are one-off and start from the figure shown. Care plans are per month. All prices in Indonesian rupiah.",
    flag: "Most chosen",
    perMonth: "Per month",
    from: "From",
    month: " / month",
    choose: "Choose",
  },
  id: {
    tiers: [
      { name: "Mulai dulu", text: "Satu masalah yang jelas, selesai cepat. Cara tercepat untuk live." },
      { name: "Paket lengkap", text: "Yang dibutuhkan kebanyakan bisnis yang sudah berjalan, tanpa tambahan yang tidak perlu." },
      { name: "Dibuat khusus", text: "Tersambung ke seluruh operasional Anda dan siap tumbuh." },
    ],
    oneOff: "Sekali bayar, per layanan",
    note: "Harga proyek dibayar sekali dan dimulai dari angka yang tertera. Paket perawatan dibayar per bulan. Semua harga dalam rupiah.",
    flag: "Paling dipilih",
    perMonth: "Per bulan",
    from: "Mulai",
    month: " / bulan",
    choose: "Pilih",
  },
};

/** The three sizes as cards, each listing what that size gets in every service plus its care plan. */
export async function PricingTiers() {
  const lang = await getLang();
  const t = text[lang];
  const projectServices = projectServicesFor(lang);
  const carePlans = carePlansFor(lang);
  const tiers = projectServices[0]?.packages.map((pack) => ({ tier: pack.tier, label: pack.label })) ?? [];
  return (
    <div className="reveal">
      <div className="packs">
        {tiers.map(({ tier, label }, index) => {
          const intro = t.tiers[index];
          const from = Math.min(...projectServices.map((service) => service.packages[index]?.price ?? Infinity));
          const care = carePlans.packages[index];
          const featured = index === 1;
          return (
            <article key={tier} className={`pack${featured ? " featured" : ""}`}>
              {featured ? <span className="pack-flag">{t.flag}</span> : null}
              <p className="pack-tier">{label}</p>
              <h3>{intro.name}</h3>
              <p className="pack-for">{intro.text}</p>
              <div className="pack-price">
                <small>{t.from}</small>
                <b>{formatPrice(lang, from)}</b>
                <p className="pack-meta">
                  <Icon name="clock" />
                  {t.oneOff}
                </p>
              </div>
              <ul className="checks tier-checks">
                {projectServices.map((service) => (
                  <li key={service.slug}>
                    <Icon name="check" />
                    <span>
                      <Link href={localize(lang, `/services/${service.slug}`)}>{service.shortName}</Link> {service.packages[index]?.name}
                    </span>
                  </li>
                ))}
                {care ? (
                  <li className="tier-care">
                    <Icon name="check" />
                    <span>
                      <Link href={localize(lang, `/services/${carePlans.slug}`)}>{care.name}</Link> {formatPrice(lang, care.price)}
                      {t.month}
                    </span>
                  </li>
                ) : null}
              </ul>
              <Link
                className={`btn btn-block${featured ? " btn-primary" : ""}`}
                href={localize(lang, `/?package=${tier}#contact`)}
                aria-label={`${t.choose} ${label}`}
              >
                {t.choose} {label}
                <Icon name="arrow" className="ic-move" />
              </Link>
            </article>
          );
        })}
      </div>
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
