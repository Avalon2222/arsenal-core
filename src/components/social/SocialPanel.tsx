import { Link } from "../Link";
import type { Service } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "../Icon";
import { SocialPlanner } from "./SocialPlanner";

const text = {
  en: { fresh: "New", alone: "On its own, or added to any package.", more: "How it works" },
  id: { fresh: "Baru", alone: "Bisa diambil sendiri, atau ditambahkan ke paket mana pun.", more: "Cara kerjanya" },
};

/** Social media handling below the packages: what it is on one side, the live slider on the other. */
export async function SocialPanel({ service }: { service: Service }) {
  const lang = await getLang();
  const t = text[lang];
  return (
    <article className="sp-panel reveal" id="social-media" aria-labelledby="social-media-title">
      <div className="sp-panel-copy">
        <div className="sp-panel-top">
          <span className="svc-icon">
            <Icon name={service.icon} />
          </span>
          <em className="sp-fresh">{t.fresh}</em>
        </div>
        <h3 id="social-media-title">{service.name}</h3>
        <p>{service.tagline}</p>
        <p className="sp-panel-alone">{t.alone}</p>
        <Link className="text-link" href={localize(lang, `/services/${service.slug}`)}>
          {t.more}
          <Icon name="arrow" />
        </Link>
      </div>
      <div className="sp-panel-tool">
        <SocialPlanner variant="compact" />
      </div>
    </article>
  );
}
