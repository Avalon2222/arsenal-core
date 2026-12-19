import Link from "next/link";
import type { Service } from "@/content/services";
import { startingPrice } from "@/content/services";
import { formatPrice } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

export async function ServiceCard({ service, delay }: { service: Service; delay?: number }) {
  const lang = await getLang();
  const from = formatPrice(lang, startingPrice(service));
  return (
    <article className="svc-card reveal" data-delay={delay}>
      <div className="svc-top">
        <span className="svc-icon">
          <Icon name={service.icon} />
        </span>
        <span className="svc-num">{service.number}</span>
      </div>
      <h3>
        <Link className="stretch" href={localize(lang, `/services/${service.slug}`)}>
          {service.name}
        </Link>
      </h3>
      <p>{service.tagline}</p>
      <div className="svc-meta">
        <span>
          {lang === "id" ? "Mulai" : "From"} <b>{from}</b>
          {service.billing === "monthly" ? (lang === "id" ? " / bulan" : " / month") : ""}
        </span>
        {service.billing === "project" ? <span>{service.packages[0]!.meta}</span> : null}
        <span className="go" aria-hidden="true">
          <Icon name="arrow" />
        </span>
      </div>
    </article>
  );
}
