import { Link } from "./Link";
import type { ReactNode } from "react";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: { label: "Start a project", cta: "Send a brief", pricing: "See packages" },
  id: { label: "Mulai proyek", cta: "Kirim brief", pricing: "Lihat paket" },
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
        </div>
      </div>
    </section>
  );
}
