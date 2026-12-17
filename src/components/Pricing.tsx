import Link from "next/link";
import type { Package, Service } from "@/content/services";
import { carePlans, projectServices } from "@/content/services";
import { formatIDR } from "@/lib/format";
import { Icon } from "./Icon";

/** Every service against the three tiers, with care plans as the last row. */
export function PricingMatrix() {
  const tiers = ["Starter", "Growth", "Pro"];
  return (
    <div className="reveal">
    <table className="matrix">
      <caption className="sr">Starting prices for each service, by package</caption>
      <thead>
        <tr>
          <th scope="col">Service</th>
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
              <Link href={`/services/${service.slug}`}>
                <span>{service.name}</span>
                <small>{service.timeline}</small>
              </Link>
            </th>
            {service.packages.map((pack, index) => (
              <td key={pack.tier} data-tier={tiers[index]} className={index === 1 ? "is-featured" : undefined}>
                <div>
                  <b>{formatIDR(pack.price)}</b>
                  <span>{pack.name}</span>
                </div>
              </td>
            ))}
          </tr>
        ))}
        <tr className="row-care">
          <th scope="row">
            <Link href={`/services/${carePlans.slug}`}>
              <span>{carePlans.name}</span>
              <small>Per month, cancel any time</small>
            </Link>
          </th>
          {carePlans.packages.map((pack, index) => (
            <td key={pack.tier} data-tier={pack.label} className={index === 1 ? "is-featured" : undefined}>
              <div>
                <b>{formatIDR(pack.price)}</b>
                <span>{pack.label} plan</span>
              </div>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
    <p className="pack-note">Project prices are one-off and start from the figure shown. Care plans are per month. All prices in Indonesian rupiah.</p>
    </div>
  );
}

export function PackageCard({ service, pack }: { service: Service; pack: Package }) {
  const monthly = service.billing === "monthly";
  return (
    <article className={`pack${pack.featured ? " featured" : ""}`}>
      {pack.featured ? <span className="pack-flag">Most chosen</span> : null}
      <p className="pack-tier">{pack.label}</p>
      <h3>{pack.name}</h3>
      <p className="pack-for">{pack.bestFor}</p>
      <div className="pack-price">
        <small>{monthly ? "Per month" : "From"}</small>
        <b>
          {formatIDR(pack.price)}
          {monthly ? <span> / month</span> : null}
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
        href={`/contact?service=${service.slug}&package=${pack.tier}`}
        aria-label={`Choose ${pack.label}: ${pack.name}`}
      >
        Choose {pack.label}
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
