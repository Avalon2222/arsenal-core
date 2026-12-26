import { Link } from "./Link";
import type { ReactNode } from "react";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export async function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  ghost,
  children,
}: {
  crumbs: { href?: string; label: string }[];
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  /** A large outlined numeral behind the heading on wide screens. */
  ghost?: string;
  children?: ReactNode;
}) {
  const lang = await getLang();
  return (
    <section className="page-hero">
      {ghost ? (
        <span className="ghost" aria-hidden="true">
          {ghost}
        </span>
      ) : null}
      <div className="wrap">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li>
              <Link href={localize(lang, "/")}>{lang === "id" ? "Beranda" : "Home"}</Link>
            </li>
            {crumbs.map((crumb) => (
              <li key={crumb.label} aria-current={crumb.href ? undefined : "page"}>
                {crumb.href ? <Link href={localize(lang, crumb.href)}>{crumb.label}</Link> : crumb.label}
              </li>
            ))}
          </ol>
        </nav>
        <p className="eyebrow reveal">{eyebrow}</p>
        <h1 className="reveal" data-delay="1">
          {title}
        </h1>
        <p className="lead reveal" data-delay="2">
          {lead}
        </p>
        {children}
      </div>
    </section>
  );
}
