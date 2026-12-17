import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatLauncher } from "@/components/ChatLauncher";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PackageCards } from "@/components/Pricing";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { Steps } from "@/components/Steps";
import { WorkCard } from "@/components/WorkCard";
import { getService, services, startingPrice } from "@/content/services";
import { site } from "@/content/site";
import { workFor } from "@/content/work";
import { formatIDR } from "@/lib/format";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMeta({ title: service.name, description: `${service.tagline} ${service.summary}`, path: `/services/${service.slug}` });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const monthly = service.billing === "monthly";
  const from = formatIDR(startingPrice(service));
  const related = workFor(service.slug, service.work).slice(0, 3);
  const others = services.filter((other) => other.slug !== service.slug);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary,
    url: `${site.url}/services/${service.slug}`,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: "Worldwide",
    offers: service.packages.map((pack) => ({
      "@type": "Offer",
      name: `${pack.label}: ${pack.name}`,
      price: pack.price,
      priceCurrency: "IDR",
      description: pack.bestFor,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <FaqSchema items={service.faqs} />

      <PageHero
        crumbs={[{ href: "/services", label: "Services" }, { label: service.shortName }]}
        eyebrow={`${service.number} · ${service.name}`}
        title={
          <>
            {service.headline.lead} <em>{service.headline.em}</em>
          </>
        }
        lead={service.summary}
        ghost={service.number}
      >
        <div className="cta-row reveal" data-delay="3">
          <Link className="btn btn-primary" href={`/contact?service=${service.slug}`}>
            {monthly ? "Start a care plan" : "Start a project"}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <a className="btn" href="#packages">
            See packages
            <Icon name="arrow-down" />
          </a>
        </div>
        <dl className="meta-row reveal" data-delay="4">
          <div>
            <dt>{monthly ? "Plans from" : "Starts from"}</dt>
            <dd>
              {from}
              {monthly ? " / mo" : ""}
            </dd>
          </div>
          <div>
            <dt>{monthly ? "Commitment" : "Delivery"}</dt>
            <dd>{service.timeline}</dd>
          </div>
          <div>
            <dt>Pricing</dt>
            <dd>{monthly ? "Flat monthly fee" : "Fixed, in writing"}</dd>
          </div>
          <div>
            <dt>Ownership</dt>
            <dd>100% yours</dd>
          </div>
        </dl>
      </PageHero>

      <section className="section" aria-labelledby="get-title">
        <div className="wrap">
          <SectionHead number="01" label="What you get" id="get-title" title={service.tagline} />
          <div className="features reveal">
            {service.deliverables.map((item, index) => (
              <div key={item.title} className="feature">
                <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {service.slug === "ai-chatbots" ? (
        <section className="section section-tight" aria-labelledby="demo-title" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="demo reveal">
              <div>
                <p className="label">Live demo</p>
                <h2 id="demo-title">
                  You are already <em>talking to one.</em>
                </h2>
                <p>
                  The Quartermaster on this site is the product. It answers from our price list and policies, replies in two languages, and admits it
                  when a question is outside what it knows. Yours would do the same with your information.
                </p>
              </div>
              <ChatLauncher questions={["How much is a WhatsApp chatbot?", "Berapa lama bikin chatbot?", "What is the capital of France?"]} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section-alt" aria-labelledby="fit-title">
        <div className="wrap split">
          <SectionHead number="02" label="Good fit" id="fit-title" title="This is for you if…">
            Not sure it applies? Describe your situation in the brief and we will tell you honestly.
          </SectionHead>
          <ul className="fit reveal">
            {service.fit.map((line, index) => (
              <li key={line}>
                <span aria-hidden="true">{index + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="packages" aria-labelledby="packages-title">
        <div className="wrap">
          <SectionHead number="03" label={monthly ? "Plans" : "Packages"} id="packages-title" title={monthly ? "Three plans, billed monthly." : "Three sizes, fixed prices."}>
            {monthly
              ? `Cancel with ${site.terms.carePlanNotice}' notice. Everything stays in your accounts either way.`
              : "Prices start from the figure shown and are confirmed in your blueprint before work begins. Need something in between? We quote that too."}
          </SectionHead>
          <div className="reveal">
            <PackageCards service={service} />
          </div>
          <p className="pack-note reveal">
            All prices in Indonesian rupiah. Third-party costs such as a domain, paid hosting or AI usage are billed at cost.{" "}
            <Link href="/pricing">Compare all services</Link>.
          </p>
        </div>
      </section>

      {!monthly ? (
        <section className="section section-alt" aria-labelledby="process-title">
          <div className="wrap">
            <SectionHead number="04" label="Process" id="process-title" title="How it goes from brief to launch.">
              The clock on every delivery time starts when you approve the blueprint.
            </SectionHead>
            <Steps />
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className={`section${monthly ? " section-alt" : ""}`} aria-labelledby="related-title">
          <div className="wrap">
            <SectionHead
              number={monthly ? "04" : "05"}
              label="In practice"
              id="related-title"
              title={monthly ? "Products we keep running." : "We have built this before."}
              aside={
                <Link className="text-link reveal" href="/work">
                  All work
                  <Icon name="arrow" />
                </Link>
              }
            >
              {monthly
                ? "These products refresh themselves around the clock without anyone touching them. Your site gets the same attention."
                : "Our founders' own products, live and open to inspect."}
            </SectionHead>
            <div className="work-grid reveal">
              {related.map((item) => (
                <WorkCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`section${monthly ? "" : " section-alt"}`} aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number={monthly ? "05" : "06"} label="Questions" id="faq-title" title={`${service.shortName}: the fine print.`} />
          <FaqList items={service.faqs} />
        </div>
      </section>

      <section className="section section-tight" aria-labelledby="others-title">
        <div className="wrap">
          <SectionHead label="Also from the studio" id="others-title" title="Pairs well with." />
          <div className="svc-grid even">
            {others.slice(0, 4).map((other, index) => (
              <ServiceCard key={other.slug} service={other} delay={index % 3} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        href={`/contact?service=${service.slug}`}
        title={
          <>
            Ready when you are. <em>A quote takes a day.</em>
          </>
        }
      >
        {monthly
          ? "Tell us what needs looking after and we will recommend the plan that fits."
          : "Send a short brief and get a fixed price and a delivery date back."}
      </CtaBand>
    </>
  );
}
