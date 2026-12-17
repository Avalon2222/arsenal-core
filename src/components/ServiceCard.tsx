import Link from "next/link";
import type { Service } from "@/content/services";
import { startingPrice } from "@/content/services";
import { formatIDR } from "@/lib/format";
import { Icon } from "./Icon";

export function ServiceCard({ service, delay }: { service: Service; delay?: number }) {
  const from = formatIDR(startingPrice(service));
  return (
    <article className="svc-card reveal" data-delay={delay}>
      <div className="svc-top">
        <span className="svc-icon">
          <Icon name={service.icon} />
        </span>
        <span className="svc-num">{service.number}</span>
      </div>
      <h3>
        <Link className="stretch" href={`/services/${service.slug}`}>
          {service.name}
        </Link>
      </h3>
      <p>{service.tagline}</p>
      <div className="svc-meta">
        <span>
          From <b>{from}</b>
          {service.billing === "monthly" ? " / month" : ""}
        </span>
        {service.billing === "project" ? <span>{service.packages[0]!.meta}</span> : null}
        <span className="go" aria-hidden="true">
          <Icon name="arrow" />
        </span>
      </div>
    </article>
  );
}
