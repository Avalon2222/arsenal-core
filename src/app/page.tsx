import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { FaqList } from "@/components/Faq";
import { FeaturedProject } from "@/components/FeaturedProject";
import { HeroCore } from "@/components/HeroCore";
import { Icon } from "@/components/Icon";
import { PricingMatrix } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { generalFaqs } from "@/content/faq";
import { principles } from "@/content/process";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { featuredWork, work } from "@/content/work";

const tools = ["Next.js", "TypeScript", "Python", "WhatsApp Business Platform", "Google Sheets", "DuckDB", "Vercel"];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="avail reveal">Now booking new projects</p>
            <h1 className="reveal" data-delay="1">
              Digital tools that <em>earn their keep.</em>
            </h1>
            <p className="lead reveal" data-delay="2">
              {site.name} is a two-person studio that builds websites, AI chatbots, dashboards and automations for small businesses. Fixed scope, fixed
              price, delivered in days, and you talk directly to the people who build it.
            </p>
            <div className="cta-row reveal" data-delay="3">
              <Link className="btn btn-primary" href="/contact">
                Start a project
                <Icon name="arrow" className="ic-move" />
              </Link>
              <Link className="btn" href="/work">
                See our work
              </Link>
            </div>
            <dl className="facts reveal" data-delay="4">
              <div>
                <dt>25+</dt>
                <dd>products shipped by our founders, all live</dd>
              </div>
              <div>
                <dt>3–5 days</dt>
                <dd>from approved brief to a live landing page</dd>
              </div>
              <div>
                <dt>100%</dt>
                <dd>of the code and accounts belong to you</dd>
              </div>
            </dl>
          </div>
          <HeroCore />
        </div>
      </section>

      <div className="strip">
        <ul className="wrap strip-in" aria-label="Tools we build with">
          <li>
            <strong>Built with</strong>
          </li>
          {tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </div>

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="wrap">
          <SectionHead number="01" label="Services" id="services-title" title="Five things we do, and do properly.">
            Each one comes as a fixed package with a clear price and delivery date. Pick one, or combine them into a single project.
          </SectionHead>
          <div className="svc-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <SectionHead number="02" label="Selected work" id="work-title" title="Proof, not promises.">
            We are a new studio, so instead of client logos here is what our founders have shipped on their own. Every project is live. Go ahead and
            poke around.
          </SectionHead>
          {featuredWork.map((item, index) => (
            <FeaturedProject key={item.slug} item={item} index={index} />
          ))}
          <p className="section-foot reveal">
            <Link className="text-link" href="/work">
              See all {work.length} projects
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <section className="section" id="process" aria-labelledby="process-title">
        <div className="wrap">
          <SectionHead number="03" label="Process" id="process-title" title="From first message to launch in four steps.">
            No discovery phases that last a quarter. You know the price and the date before we write a line of code.
          </SectionHead>
          <Steps />
        </div>
      </section>

      <section className="section section-alt" id="pricing" aria-labelledby="pricing-title">
        <div className="wrap">
          <SectionHead
            number="04"
            label="Pricing"
            id="pricing-title"
            title="Prices on the page, not hidden behind a call."
            aside={
              <Link className="text-link reveal" href="/pricing">
                Compare every package
                <Icon name="arrow" />
              </Link>
            }
          >
            Every service comes in three sizes. Start small and move up when the business does.
          </SectionHead>
          <PricingMatrix />
        </div>
      </section>

      <section className="section" id="why" aria-labelledby="why-title">
        <div className="wrap">
          <SectionHead number="05" label="How we work" id="why-title" title="Small on purpose.">
            Two founders and no layers in between. That is how the price stays low and the answers stay fast.
          </SectionHead>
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
            <Link className="text-link" href="/about">
              Meet the studio
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <section className="section section-alt" id="faq" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="06" label="Questions" id="faq-title" title="Asked before the first call.">
            Something else on your mind? The Quartermaster in the corner answers day and night.
          </SectionHead>
          <FaqList items={generalFaqs.slice(0, 6)} />
        </div>
      </section>

      <CtaBand title={<>Tell us what you need. <em>We will tell you what it costs.</em></>}>
        A one-minute brief gets you a fixed quote and a delivery date, usually within one working day.
      </CtaBand>
    </>
  );
}
