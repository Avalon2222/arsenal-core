import { Link } from "./Link";
import type { ReactNode } from "react";
import { whatsappLink } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: { label: "Start a project", cta: "Send a brief", pricing: "See packages", whatsapp: "Chat on WhatsApp" },
  id: { label: "Mulai proyek", cta: "Kirim brief", pricing: "Lihat paket", whatsapp: "Chat di WhatsApp" },
};

export async function CtaBand({
  label,
  title,
  children,
  href = "/#contact",
  cta,
}: {
  label?: string;
  title: ReactNode;
  children?: ReactNode;
  href?: string;
  cta?: string;
}) {
  const lang = await getLang();
  const t = text[lang];
  const whatsapp = whatsappLink(lang);
  return (
    <section className="band" aria-labelledby="band-title">
      <div className="wrap reveal">
        <p className="label">{label ?? t.label}</p>
        <h2 id="band-title">{title}</h2>
        {children ? <p className="sub">{children}</p> : null}
        <div className="cta-row">
          <Link className="btn btn-primary" href={localize(lang, href)}>
            {cta ?? t.cta}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href={localize(lang, "/pricing")}>
            {t.pricing}
          </Link>
          {whatsapp ? (
            <a className="btn" href={whatsapp} target="_blank" rel="noopener">
              <Icon name="whatsapp" />
              {t.whatsapp}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
