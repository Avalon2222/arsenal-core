import { Link } from "../Link";
import type { Service } from "@/content/services";
import { SOCIAL_DAYS } from "@/content/pricing";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "../Icon";
import { SocialPlanner } from "./SocialPlanner";

const text = {
  en: { fresh: "New", try: "Try the slider", from: `From ${SOCIAL_DAYS[0]} to ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} days` },
  id: { fresh: "Baru", try: "Coba geser", from: `Dari ${SOCIAL_DAYS[0]} sampai ${SOCIAL_DAYS[SOCIAL_DAYS.length - 1]} hari` },
};

/** The social media handling card on the home page: wider than the others, with the live slider inside it. */
export async function SocialTeaser({ service, delay }: { service: Service; delay?: number }) {
  const lang = await getLang();
  const t = text[lang];
  return (
    <article className="svc-card svc-card-wide reveal" data-delay={delay}>
      <div className="svc-wide-copy">
        <div className="svc-top">
          <span className="svc-icon">
            <Icon name={service.icon} />
          </span>
          <span className="svc-num">
            {service.number} <em className="svc-fresh">{t.fresh}</em>
          </span>
        </div>
        <h3>
          <Link href={localize(lang, `/services/${service.slug}`)}>{service.name}</Link>
        </h3>
        <p>{service.tagline}</p>
        <div className="svc-meta">
          <span>{t.from}</span>
          <span className="svc-try">
            {t.try}
            <Icon name="sliders" />
          </span>
        </div>
      </div>
      <div className="svc-wide-tool">
        <SocialPlanner variant="compact" />
      </div>
    </article>
  );
}
