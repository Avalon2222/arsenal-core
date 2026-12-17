import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { alwaysIncluded, services } from "@/content/services";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Services",
  description: "Websites, AI chatbots, data dashboards, workflow automation and monthly care for small businesses. Fixed packages with clear prices and delivery dates.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Services" }]}
        eyebrow="Services"
        title={
          <>
            Five services. <em>One standard.</em>
          </>
        }
        lead="Everything a small business needs to look sharp, answer faster and stop doing the same task twice. Each service is a fixed package: you know the scope, the price and the date before we start."
      >
        <div className="cta-row reveal" data-delay="3">
          <Link className="btn btn-primary" href="/contact">
            Start a project
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href="/pricing">
            Compare prices
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-labelledby="all-services">
        <div className="wrap">
          <h2 className="sr" id="all-services">
            All services
          </h2>
          <div className="svc-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="included-title">
        <div className="wrap">
          <SectionHead number="01" label="Always included" id="included-title" title="Whatever you choose, this comes with it.">
            The parts of a project that are easy to skip and expensive to skip. They are in every package, at every tier.
          </SectionHead>
          <div className="features reveal">
            {alwaysIncluded.map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap">
          <SectionHead number="02" label="Process" id="process-title" title="The same four steps, every time.">
            Predictable for you, repeatable for us. It is how small projects ship in days.
          </SectionHead>
          <Steps />
        </div>
      </section>

      <CtaBand title={<>Not sure which one you need? <em>Describe the problem.</em></>}>
        Tell us what is slowing the business down. We will recommend the smallest thing that fixes it.
      </CtaBand>
    </>
  );
}
