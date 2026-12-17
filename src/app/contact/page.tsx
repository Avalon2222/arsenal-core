import type { Metadata } from "next";
import { BriefBuilder } from "@/components/BriefBuilder";
import { Channels } from "@/components/Channels";
import { PageHero } from "@/components/PageHero";
import { services } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: `Start a project with ${site.name}. Send a one-minute brief and get a fixed price and a delivery date back.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact" }]}
        eyebrow="Contact"
        title={
          <>
            Tell us what you need. <em>We will tell you what it costs.</em>
          </>
        }
        lead="Fill in the brief and you get back a fixed price and a delivery date. No sales call required, no obligation attached."
      />
      <section className="section section-tight">
        <div className="wrap contact-grid">
          <BriefBuilder companyName={site.name} services={services.map((service) => ({ slug: service.slug, name: service.name }))} channels={contactChannels()} />
          <aside>
            <div className="aside-card">
              <h2>What happens next</h2>
              <ol>
                <li>
                  <span>
                    <b>We read it properly</b>A founder replies, usually within one working day, with any questions.
                  </span>
                </li>
                <li>
                  <span>
                    <b>You get a blueprint</b>One page with the scope, the fixed price and the delivery date.
                  </span>
                </li>
                <li>
                  <span>
                    <b>You decide</b>Approve it and we start. If it is not right, you owe us nothing.
                  </span>
                </li>
              </ol>
            </div>
            <div className="aside-card">
              <h2>Prefer to talk first?</h2>
              <Channels />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
