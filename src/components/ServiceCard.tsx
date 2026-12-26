import { Link } from "./Link";
import type { Service } from "@/content/services";
import { launchOf, NOTHING, pricingFor, regularOf } from "@/content/pricing";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Price } from "./Currency";
import { CutTag, Was } from "./Deal";
import { Icon } from "./Icon";

export async function ServiceCard({ service, delay }: { service: Service; delay?: number }) {
  const lang = await getLang();
  const p = pricingFor(lang);
  const monthly = service.billing === "monthly";
  const first = service.packages.find((pack) => pack.price) ?? service.packages[0]!;
  const priced = service.packages.find((pack) => pack.price);
  const period = priced ? (priced.period === "month" ? p.perMonth : priced.period === "year" ? p.perYear : "") : "";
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
          {monthly ? (
            <>
              <b><Price of={NOTHING} /></b> {lang === "id" ? "tanpa langganan" : "no subscription"}
            </>
          ) : priced?.price ? (
            <>
              <span className="svc-was deal-mini">
                <Was amount={regularOf(priced.price)} lang={lang} /> <CutTag price={priced.price} />
              </span>
              {p.from.toLowerCase()} <b><Price of={launchOf(priced.price)} /></b> {period}
            </>
          ) : null}
        </span>
        {!monthly ? <span>{first.meta}</span> : null}
        <span className="go" aria-hidden="true">
          <Icon name="arrow" />
        </span>
      </div>
    </article>
  );
}
