import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="lost">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1>
          Nothing stored <em>at this address.</em>
        </h1>
        <p className="lead">The page may have moved, or the link was mistyped. Everything we do is one click from the home page.</p>
        <div className="cta-row">
          <Link className="btn btn-primary" href="/">
            Back to home
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href="/services">
            See services
          </Link>
        </div>
      </div>
    </section>
  );
}
