import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { Team } from "@/components/Team";
import { principles } from "@/content/process";
import { site } from "@/content/site";
import { founders } from "@/content/team";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: `${site.name} is a two-person digital studio based in ${site.base}. Founder-led, fixed-price, and built around small businesses.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "About" }]}
        eyebrow="About"
        title={
          <>
            Small studio. <em>Serious tools.</em>
          </>
        }
        lead={`${site.name} was founded in ${site.founded} on a simple observation: small businesses either pay agency prices for template work, or go without. We set out to be the alternative.`}
      />

      <section className="section" aria-labelledby="story-title">
        <div className="wrap split">
          <SectionHead number="01" label="Why we exist" id="story-title" title="The good tools should not be reserved for big companies." />
          <div className="prose reveal">
            <p>
              A corner shop with a clear website, an assistant that answers at midnight and a dashboard that shows yesterday's sales competes
              differently. <strong>None of that needs a large budget any more. It needs someone who knows how to build it properly.</strong>
            </p>
            <p>
              That is the whole idea behind {site.name}, short for {site.expansion}: well-made digital tools, sized and priced for businesses with five
              employees rather than five hundred. We keep the studio small on purpose, so the people you brief are the people who build.
            </p>
            <p>
              We are based in {site.base} and work in {site.languages}. Before starting the studio, our founders spent their time shipping their own
              products: live maps, data dashboards and AI assistants, more than twenty-five of them, all still running.{" "}
              <Link className="text-link" href="/work" style={{ padding: 0 }}>
                See the work
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="team-title">
        <div className="wrap">
          <SectionHead number="02" label="Team" id="team-title" title={founders.length > 1 ? "Two founders. No middlemen." : "Founder-led. No middlemen."}>
            No sales team, no account managers and no juniors learning on your project. You work with the founders from the first message to launch
            day.
          </SectionHead>
          <Team />
        </div>
      </section>

      <section className="section" aria-labelledby="principles-title">
        <div className="wrap">
          <SectionHead number="03" label="Principles" id="principles-title" title="Six rules we do not bend." />
          <div className="features reveal">
            {principles.map((principle, index) => (
              <div key={principle.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </div>
            ))}
          </div>
          <p className="section-foot reveal">
            <Link className="text-link" href="/services">
              See what we build
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <CtaBand title={<>Work with the people <em>who do the work.</em></>}>
        Send a brief and a founder replies, usually within one working day.
      </CtaBand>
    </>
  );
}
