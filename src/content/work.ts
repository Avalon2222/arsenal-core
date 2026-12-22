import { conceptCases } from "./cases/index.ts";

/** The story behind a concept project: what hurt, what was built, what changed. */
export type CaseStudy = { problem: string; solution: string; result: string };

export type WorkItem = {
  slug: string;
  title: string;
  /** Short category shown above the title. */
  kind: string;
  hook: string;
  summary: string;
  /** What this build demonstrates for a client project. */
  proves: string;
  stack: string[];
  /** Service slugs from content/services.ts. */
  services: string[];
  /** The running demo. The site links to demos only, never to source code. */
  live: string;
  /** Key in lib/workImages.ts. Leave out to render a typographic cover instead. */
  image?: string;
  imageAlt?: string;
  /** Founder id from content/team.ts. */
  by: string;
  /** The main project: the full-width scene on the home page and the wide card on /work. */
  featured?: boolean;
  /** A demo built for a fictional business. Shown with a "Concept project" label. */
  concept?: boolean;
  caseStudy?: CaseStudy;
};

/** The Indonesian copy of one item. Links, stack and images come from the English one. */
export type WorkItemId = { kind: string; hook: string; summary: string; proves: string; imageAlt?: string; caseStudy?: CaseStudy };

/** One file in content/cases: a concept project in both languages. */
export type ConceptCase = { en: WorkItem; id: WorkItemId };

/** Concept projects for fictional small businesses. Each one lives in content/cases. */
export const conceptWork: WorkItem[] = conceptCases.map((entry) => ({ ...entry.en, concept: true }));

export const work: WorkItem[] = conceptWork;

/* ---------- Indonesian ---------- */

type Lang = "en" | "id";

const conceptId: Record<string, WorkItemId> = Object.fromEntries(conceptCases.map((entry) => [entry.en.slug, entry.id]));

const workIdList: WorkItem[] = work.map((item) => ({ ...item, ...(conceptId[item.slug] ?? {}) }));

export function workList(lang: Lang): WorkItem[] {
  return lang === "id" ? workIdList : work;
}

export function conceptWorkFor(lang: Lang): WorkItem[] {
  return workList(lang).filter((item) => item.concept);
}

/** The main project, shown above all others. */
export function mainWorkFor(lang: Lang): WorkItem | undefined {
  return workList(lang).find((item) => item.featured);
}

/** The projects that show a service, in the given language: the service's picks first, then the rest. */
export function relatedWork(lang: Lang, serviceSlug: string, slugs: string[]): WorkItem[] {
  const list = workList(lang);
  const ordered = slugs.map((slug) => list.find((item) => item.slug === slug)).filter((item): item is WorkItem => Boolean(item));
  const rest = list.filter((item) => item.services.includes(serviceSlug) && !slugs.includes(item.slug));
  return [...ordered, ...rest];
}
