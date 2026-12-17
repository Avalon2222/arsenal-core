import Link from "next/link";
import type { ReactNode } from "react";

export function PageHero({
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
              <Link href="/">Home</Link>
            </li>
            {crumbs.map((crumb) => (
              <li key={crumb.label} aria-current={crumb.href ? undefined : "page"}>
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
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
