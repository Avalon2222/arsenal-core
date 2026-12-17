import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { FaqList, FaqSchema } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PackageCards, PricingMatrix } from "@/components/Pricing";
import { PricingTabs } from "@/components/PricingTabs";
import { SectionHead } from "@/components/SectionHead";
import { generalFaqs } from "@/content/faq";
import { alwaysIncluded, carePlans, projectServices } from "@/content/services";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Pricing",
  description: "Fixed package prices for websites, AI chatbots, dashboards and automation, plus monthly care plans. Every price is on the page.",
  path: "/pricing",
});

export default function PricingPage() {
  const faqs = generalFaqs.slice(0, 5);
  return (
    <>
      <FaqSchema items={faqs} />
      <PageHero
        crumbs={[{ label: "Pricing" }]}
        eyebrow="Pricing"
        title={
          <>
            Every price, <em>on the page.</em>
          </>
        }
        lead="No hourly rates and no quote that depends on how you sound on the phone. Each service comes in three fixed sizes, confirmed in writing before work begins."
      >
        <div className="cta-row reveal" data-delay="3">
          <a className="btn btn-primary" href="#packages">
            See the packages
            <Icon name="arrow-down" />
          </a>
          <Link className="btn" href="/contact">
            Get a fixed quote
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-labelledby="overview-title">
        <div className="wrap">
          <SectionHead number="01" label="At a glance" id="overview-title" title="Four services, three sizes each.">
            Starter solves one clear problem. Growth suits most established businesses. Pro connects to the rest of your operation.
          </SectionHead>
          <PricingMatrix />
        </div>
      </section>

      <section className="section section-alt" id="packages" aria-labelledby="packages-title">
        <div className="wrap">
          <SectionHead number="02" label="Packages" id="packages-title" title="What each package includes.">
            Choose a service to see its three packages side by side.
          </SectionHead>
          <div className="reveal">
            <PricingTabs tabs={projectServices.map((service) => ({ slug: service.slug, label: service.shortName, panel: <PackageCards service={service} /> }))} />
          </div>
          <p className="pack-note reveal">
            Prices start from the figure shown, in Indonesian rupiah. Payment is {site.terms.deposit}. Third-party costs such as a domain, paid hosting,
            WhatsApp Business Platform charges or AI usage are billed at cost.
          </p>
        </div>
      </section>

      <section className="section" id="care" aria-labelledby="care-title">
        <div className="wrap">
          <SectionHead
            number="03"
            label="Monthly care"
            id="care-title"
            title="Then keep it running."
            aside={
              <Link className="text-link reveal" href={`/services/${carePlans.slug}`}>
                How care plans work
                <Icon name="arrow" />
              </Link>
            }
          >
            Optional, month to month, and cancellable with {site.terms.carePlanNotice}' notice. Hosting, updates, backups and small changes become
            our job.
          </SectionHead>
          <div className="reveal">
            <PackageCards service={carePlans} />
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="included-title">
        <div className="wrap">
          <SectionHead number="04" label="Always included" id="included-title" title="In every package, at every price." />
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

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap split">
          <SectionHead number="05" label="Questions" id="faq-title" title="Money questions, answered plainly." />
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand cta="Get a fixed quote" title={<>Something that does not fit a box? <em>We quote that too.</em></>}>
        Combine services, trim a package or describe something else entirely. The quote is still fixed, and still in writing.
      </CtaBand>
    </>
  );
}
