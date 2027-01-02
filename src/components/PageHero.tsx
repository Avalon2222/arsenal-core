import { Link } from "./Link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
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
  const home = lang === "id" ? "Beranda" : "Home";
  // The same trail for search engines. The last step is the page itself, which needs no address.
  const trail = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ href: "/", label: home }, ...crumbs].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: `${site.url}${localize(lang, crumb.href).replace(/^\/$/, "")}` } : {}),
    })),
  };
  return (
    <section className="page-hero">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(trail).replace(/</g, "\\u003c") }} />
      {ghost ? (
        <span className="ghost" aria-hidden="true">
          {ghost}
        </span>
      ) : null}
      <div className="wrap">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li>
              <Link href={localize(lang, "/")}>{home}</Link>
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
