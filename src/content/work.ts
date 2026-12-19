import { conceptCases } from "./cases/index.ts";
import { workId } from "./work.id.ts";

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
  live?: string;
  code?: string;
  /** Key in lib/workImages.ts. Leave out to render a typographic cover instead. */
  image?: string;
  imageAlt?: string;
  /** Founder id from content/team.ts. */
  by: string;
  featured?: boolean;
  /** A demo built for a fictional business. Shown with a "Concept project" label. */
  concept?: boolean;
  caseStudy?: CaseStudy;
};

/** The Indonesian copy of one item. Links, stack and images come from the English one. */
export type WorkItemId = { kind: string; hook: string; summary: string; proves: string; imageAlt?: string; caseStudy?: CaseStudy };

/** One file in content/cases: a concept project in both languages. */
export type ConceptCase = { en: WorkItem; id: WorkItemId };

/** Products the founders built and run on their own. */
const founderWork: WorkItem[] = [
  {
    slug: "eye-of-garuda",
    title: "Eye of Garuda",
    kind: "Web application",
    hook: "The archipelago never sleeps. Neither does the eye.",
    summary:
      "A cinematic defense console for Indonesia on a WebGL globe: 200 military bases, live ships and military aircraft, 900 satellites tracked right in the browser, and a built-in assistant that answers from the map's own data.",
    proves: "Heavy, interactive front-ends that still feel smooth on a phone.",
    stack: ["Next.js", "TypeScript", "MapLibre GL", "satellite.js"],
    services: ["websites", "ai-chatbots"],
    live: "https://eye-of-garuda.vercel.app",
    code: "https://github.com/Avalon2222/eye-of-garuda",
    image: "eye-of-garuda",
    imageAlt: "Eye of Garuda: a dark console showing Indonesia on a 3D globe with bases, ships and arms-import arcs",
    by: "adam",
    featured: true,
  },
  {
    slug: "talk-to-the-data",
    title: "Talk to the Data",
    kind: "AI assistant",
    hook: "The data finally talks back.",
    summary:
      "One chatbot across 25 open-data projects. Ask in English or Indonesian; it writes the query, computes the answer, draws the chart and shows the exact rows it used. If the data cannot answer, it says so.",
    proves: "Assistants that answer from real data and never invent a number.",
    stack: ["Python", "pandas", "Plotly", "Streamlit", "LLM tool calling"],
    services: ["ai-chatbots", "data-dashboards"],
    live: "https://talk-to-the-data.streamlit.app",
    code: "https://github.com/Avalon2222/talk-to-the-data",
    image: "talk-to-the-data",
    imageAlt: "Talk to the Data: a chat interface answering a question about regional spending with a bar chart",
    by: "adam",
    featured: true,
  },
  {
    slug: "cyber-attack-map-id",
    title: "Cyber Attack Map ID",
    kind: "Web application · Data pipeline",
    hook: "Who's knocking on Indonesia's digital door?",
    summary:
      "A threat map that stays honest about what it shows. Attack origins arc into Indonesia on a dark globe, weighted by Cloudflare Radar, while a scheduled pipeline rebuilds the whole snapshot every two hours without anyone touching it.",
    proves: "Automations that run around the clock and keep a live product fresh.",
    stack: ["Next.js", "TypeScript", "MapLibre GL", "GitHub Actions"],
    services: ["websites", "automation", "care-plans"],
    live: "https://cyber-attack-map-id.vercel.app",
    code: "https://github.com/Avalon2222/cyber-attack-map-id",
    image: "cyber-attack-map-id",
    imageAlt: "Cyber Attack Map ID: attack arcs flying into Indonesia on a dark globe beside a live indicator feed",
    by: "adam",
    featured: true,
  },
  {
    slug: "garuda-ledger",
    title: "Garuda Ledger",
    kind: "Data product",
    hook: "Secrets have budgets. Budgets leave receipts.",
    summary:
      "A link-analysis console for Indonesian defense and security procurement: 44,092 awarded tenders and 11,593 vendors on an interactive graph, with statistical patterns computed from the data and a daily pipeline that keeps it current.",
    proves: "Turning tens of thousands of messy records into something a person can explore.",
    stack: ["Next.js", "TypeScript", "Canvas", "ETL pipeline"],
    services: ["data-dashboards", "automation", "care-plans"],
    live: "https://garuda-ledger.vercel.app",
    code: "https://github.com/Avalon2222/garuda-ledger",
    image: "garuda-ledger",
    imageAlt: "Garuda Ledger: a network graph of agencies and vendors with summary figures in a side panel",
    by: "adam",
  },
  {
    slug: "disaster-ops",
    title: "Disaster Ops",
    kind: "Web application",
    hook: "The room that stays awake.",
    summary:
      "A live disaster console for Indonesia. Fire hotspots from three satellites, earthquakes merged from two agencies, volcano alerts, flood reports and weather warnings pulled from a dozen public sources into one screen that refreshes itself.",
    proves: "Many live data sources, one calm interface, no manual updates.",
    stack: ["Next.js", "TypeScript", "MapLibre GL"],
    services: ["websites", "automation", "care-plans"],
    live: "https://disaster-ops-id.vercel.app",
    code: "https://github.com/Avalon2222/disaster-ops",
    image: "disaster-ops",
    imageAlt: "Disaster Ops: a dark map of Indonesia with fire hotspots, earthquakes and a layer panel",
    by: "adam",
  },
  {
    slug: "dc-impact-dashboard",
    title: "DC Impact Dashboard",
    kind: "Dashboard",
    hook: "The machines are thirsty.",
    summary:
      "Maps 27 data centers in Indonesia and estimates the electricity and cooling water each one uses, then translates the totals into households and neighbourhoods. Ships with a SQL explorer, a prediction model and an API.",
    proves: "Dashboards that turn raw figures into numbers people can feel.",
    stack: ["Python", "DuckDB", "Plotly", "Streamlit", "FastAPI"],
    services: ["data-dashboards"],
    live: "https://dc-impact-dashboard.streamlit.app",
    code: "https://github.com/Avalon2222/dc-impact-dashboard",
    image: "dc-impact-dashboard",
    imageAlt: "DC Impact Dashboard: KPI tiles for facilities, capacity, electricity and water above a map of Indonesia",
    by: "adam",
  },
  {
    slug: "strait-watch",
    title: "Strait Watch",
    kind: "Live dashboard",
    hook: "The world's busiest chokepoint, live.",
    summary:
      "A live map of ship traffic in the Strait of Malacca from public AIS signals, streamed over WebSocket, with daily transit counts since 2019 for comparison. An offline sample takes over when the stream drops.",
    proves: "Real-time data handled gracefully, including when the source goes quiet.",
    stack: ["Python", "WebSockets", "Folium", "Plotly", "Streamlit"],
    services: ["data-dashboards"],
    live: "https://strait-watch.streamlit.app",
    code: "https://github.com/Avalon2222/strait-watch",
    image: "strait-watch",
    imageAlt: "Strait Watch: a dark map of the Singapore Strait with vessels coloured by type",
    by: "adam",
  },
  {
    slug: "adammucoffa",
    title: "adammucoffa.com",
    kind: "Website · AI assistant",
    hook: "The front door.",
    summary:
      "A hand-built portfolio site: no framework, no trackers, a strict security policy and two languages. Its Concierge chatbot knows every public repository on the account and refreshes its own knowledge weekly.",
    proves: "Small sites done properly: fast, private, bilingual and with an assistant on the door.",
    stack: ["HTML", "CSS", "JavaScript", "Vercel Functions"],
    services: ["websites", "ai-chatbots"],
    live: "https://adammucoffa.com",
    code: "https://github.com/Avalon2222/adammucoffa.com",
    image: "adammucoffa",
    imageAlt: "adammucoffa.com: a dark hero section with a serif headline and gold accents",
    by: "adam",
  },
  {
    slug: "discord-ai-partner",
    title: "Discord AI Partner",
    kind: "Chatbot",
    hook: "A co-founder that is always online.",
    summary:
      "A Discord bot that works as a brainstorming partner for a founding team. Mention it to talk through an idea; it remembers the recent conversation in each channel and can switch language models without a code change.",
    proves: "Assistants that live inside the chat tools a team already uses.",
    stack: ["Node.js", "discord.js", "Groq"],
    services: ["ai-chatbots"],
    code: "https://github.com/Avalon2222/discord-ai-partner",
    by: "adam",
  },

  /*
   * Second founder's projects go here. Copy the block below, fill it in and set `by`
   * to their id in content/team.ts. Screenshots are 1440 × 900 WebP files registered
   * in lib/workImages.ts; without one, the card shows a typographic cover.
   *
   * {
   *   slug: "project-slug",
   *   title: "Project name",
   *   kind: "Website",
   *   hook: "One line that sells it.",
   *   summary: "Two or three sentences on what it is and what it does.",
   *   proves: "What a client should take from it.",
   *   stack: ["Tool", "Tool"],
   *   services: ["websites"],
   *   live: "https://",
   *   code: "https://",
   *   image: "project-slug",
   *   imageAlt: "What the screenshot shows",
   *   by: "partner",
   * },
   */
];

/** Concept projects for fictional small businesses. Each one lives in content/cases. */
export const conceptWork: WorkItem[] = conceptCases.map((entry) => ({ ...entry.en, concept: true }));

export const work: WorkItem[] = [...conceptWork, ...founderWork];

export const featuredWork = founderWork.filter((item) => item.featured);

export function workFor(serviceSlug: string, slugs: string[]): WorkItem[] {
  const ordered = slugs.map((slug) => work.find((item) => item.slug === slug)).filter((item): item is WorkItem => Boolean(item));
  const rest = work.filter((item) => item.services.includes(serviceSlug) && !slugs.includes(item.slug));
  return [...ordered, ...rest];
}

/* ---------- Indonesian ---------- */

type Lang = "en" | "id";

const conceptId: Record<string, WorkItemId> = Object.fromEntries(conceptCases.map((entry) => [entry.en.slug, entry.id]));

const workIdList: WorkItem[] = work.map((item) => ({ ...item, ...(workId[item.slug] ?? conceptId[item.slug] ?? {}) }));

export function workList(lang: Lang): WorkItem[] {
  return lang === "id" ? workIdList : work;
}

export function featuredWorkFor(lang: Lang): WorkItem[] {
  return workList(lang).filter((item) => item.featured && !item.concept);
}

export function conceptWorkFor(lang: Lang): WorkItem[] {
  return workList(lang).filter((item) => item.concept);
}

export function founderWorkFor(lang: Lang): WorkItem[] {
  return workList(lang).filter((item) => !item.concept);
}

/** The projects that show a service, in the given language. */
export function relatedWork(lang: Lang, serviceSlug: string, slugs: string[]): WorkItem[] {
  const list = workList(lang);
  const concepts = list.filter((item) => item.concept && item.services.includes(serviceSlug));
  const ordered = slugs.map((slug) => list.find((item) => item.slug === slug)).filter((item): item is WorkItem => Boolean(item) && !item!.concept);
  const rest = list.filter((item) => !item.concept && item.services.includes(serviceSlug) && !slugs.includes(item.slug));
  return [...concepts, ...ordered, ...rest];
}
