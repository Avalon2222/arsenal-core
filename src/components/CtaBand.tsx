import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function CtaBand({
  label = "Start a project",
  title,
  children,
  href = "/contact",
  cta = "Send a brief",
}: {
  label?: string;
  title: ReactNode;
  children?: ReactNode;
  href?: string;
  cta?: string;
}) {
  return (
    <section className="band" aria-labelledby="band-title">
      <div className="wrap reveal">
        <p className="label">{label}</p>
        <h2 id="band-title">{title}</h2>
        {children ? <p className="sub">{children}</p> : null}
        <div className="cta-row">
          <Link className="btn btn-primary" href={href}>
            {cta}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href="/pricing">
            See pricing
          </Link>
        </div>
      </div>
    </section>
  );
}
