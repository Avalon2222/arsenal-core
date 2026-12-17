import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { WorkCard } from "@/components/WorkCard";
import { WorkGrid } from "@/components/WorkGrid";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { work } from "@/content/work";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Work",
  description: `Products designed, built and run by the founders of ${site.name}: web applications, AI assistants, dashboards and data pipelines. All live, most open source.`,
  path: "/work",
});

export default function WorkPage() {
  const filters = services
    .map((service) => ({ slug: service.slug, label: service.shortName, count: work.filter((item) => item.services.includes(service.slug)).length }))
    .filter((filter) => filter.count > 0);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Work" }]}
        eyebrow="Work"
        title={
          <>
            Proof, <em>not promises.</em>
          </>
        }
        lead={`${site.name} is a new studio, so there are no client logos to show yet. What we can show is better evidence: products our founders designed, built and still run. Every one is live, and most are open source, so you can read the code as well as click around.`}
      />
      <section className="section" aria-labelledby="work-list">
        <div className="wrap">
          <h2 className="sr" id="work-list">
            All projects
          </h2>
          <WorkGrid filters={filters} cards={work.map((item) => ({ slug: item.slug, services: item.services, node: <WorkCard item={item} /> }))} />
        </div>
      </section>
      <CtaBand title={<>Yours could be <em>the next one here.</em></>}>
        Early clients get the founders' full attention, and a case study they are proud to be in.
      </CtaBand>
    </>
  );
}
