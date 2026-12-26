import { Link } from "./Link";
import type { Service } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

export async function ServiceCard({ service, delay }: { service: Service; delay?: number }) {
  const lang = await getLang();
  const monthly = service.billing === "monthly";
  const sizes = lang === "id" ? (monthly ? "paket bulanan" : "paket") : monthly ? "monthly plans" : "packages";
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
          <b>{service.packages.length}</b> {sizes}
        </span>
        {!monthly ? <span>{service.packages[0]!.meta}</span> : null}
        <span className="go" aria-hidden="true">
          <Icon name="arrow" />
        </span>
      </div>
    </article>
  );
}
