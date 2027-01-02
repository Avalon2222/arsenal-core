import { Link } from "./Link";
import type { Service } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

/** What the service does and how long it takes. Prices are left to the pricing section and the service page. */
export async function ServiceCard({ service, delay }: { service: Service; delay?: number }) {
  const lang = await getLang();
  // Content for a period is chosen on a slider, so that card opens the page right at it.
  const plan = service.billing === "plan";
  return (
    <article className="svc-card reveal" data-delay={delay}>
      <div className="svc-top">
        <span className="svc-icon">
          <Icon name={service.icon} />
        </span>
        <span className="svc-num">{service.number}</span>
      </div>
      <h3>
        <Link className="stretch" href={localize(lang, `/services/${service.slug}${plan ? "#packages" : ""}`)}>
          {service.name}
        </Link>
      </h3>
      <p>{service.tagline}</p>
      <div className="svc-meta">
        <span>{service.billing === "monthly" || plan ? service.timeline : service.packages[0]!.meta}</span>
        <span className="go" aria-hidden="true">
          <Icon name="arrow" />
        </span>
      </div>
    </article>
  );
}
