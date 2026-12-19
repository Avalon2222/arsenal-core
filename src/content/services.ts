import { alwaysIncludedId, servicesId } from "./services.id.ts";

export type Tier = "starter" | "growth" | "pro";

export type Package = {
  tier: Tier;
  /** Tier label shown above the name: Starter / Growth / Pro, or the care plan names. */
  label: string;
  name: string;
  /** Price in IDR. Project packages are one-off "from" prices; care plans are per month. */
  price: number;
  /** Delivery time for projects, response time for care plans. */
  meta: string;
  bestFor: string;
  features: string[];
  featured?: boolean;
};

export type Service = {
  slug: string;
  number: string;
  name: string;
  shortName: string;
  icon: "browser" | "chat" | "chart" | "flow" | "shield";
  headline: { lead: string; em: string };
  tagline: string;
  summary: string;
  /** One-line Indonesian summary used by the assistant when a visitor writes in Indonesian. */
  summaryId: string;
  billing: "project" | "monthly";
  timeline: string;
  deliverables: { title: string; text: string }[];
  fit: string[];
  packages: Package[];
  faqs: { q: string; a: string }[];
  /** Slugs from content/work.ts that show this service in practice. */
  work: string[];
};

export const services: Service[] = [
  {
    slug: "websites",
    number: "01",
    name: "Websites & landing pages",
    shortName: "Websites",
    icon: "browser",
    headline: { lead: "A website that works", em: "as hard as you do." },
    tagline: "Fast, clear and built to turn visitors into enquiries.",
    summary:
      "Company profiles, landing pages and catalogues designed from scratch, tested on real phones and live in days. No page builders, and no template you will spot on ten competitors.",
    summaryId: "Website company profile, landing page, dan katalog yang cepat, rapi di HP, dan tayang dalam hitungan hari.",
    billing: "project",
    timeline: "3 days to 3 weeks",
    deliverables: [
      {
        title: "Design made for you",
        text: "A layout, type and colour system built around your brand, not a theme with your logo dropped in.",
      },
      {
        title: "Mobile first",
        text: "Most of your visitors arrive on a phone. Every page is checked from 360 px wide up to a desktop monitor.",
      },
      {
        title: "Speed you can measure",
        text: "Optimised images, self-hosted fonts and lean code. We aim for a Lighthouse score above 90 on mobile and show you the report.",
      },
      {
        title: "Found on Google",
        text: "Clean titles and descriptions, a sitemap, social preview images and Search Console set up in your name.",
      },
      {
        title: "Enquiries that reach you",
        text: "WhatsApp buttons and contact forms wired to the channel you actually check.",
      },
      {
        title: "Yours to keep",
        text: "Domain, hosting and code sit in your accounts. You get a short guide and a walkthrough call at handover.",
      },
    ],
    fit: [
      "You send customers to an Instagram bio or a marketplace page and want a home of your own.",
      "Your current site is slow, dated or impossible to update.",
      "You are launching a product, a branch or a campaign and need a page live this week.",
    ],
    packages: [
      {
        tier: "starter",
        label: "Starter",
        name: "Landing page",
        price: 111_000,
        meta: "3–5 working days",
        bestFor: "One offer, one page, live this week.",
        features: [
          "One page with up to 6 sections",
          "Custom design and copy polish",
          "WhatsApp button and contact form",
          "SEO basics and social preview image",
          "Domain and hosting setup",
          "1 revision round",
          "14 days of post-launch fixes",
        ],
      },
      {
        tier: "growth",
        label: "Growth",
        name: "Company profile",
        price: 222_000,
        meta: "7–10 working days",
        bestFor: "A complete home for an established business.",
        featured: true,
        features: [
          "Up to 6 pages",
          "Custom design system",
          "Blog or catalogue with up to 20 items",
          "Search Console and Business Profile setup",
          "Privacy-friendly analytics",
          "2 revision rounds",
          "30 days of post-launch fixes",
        ],
      },
      {
        tier: "pro",
        label: "Pro",
        name: "Custom build",
        price: 333_000,
        meta: "2–3 weeks",
        bestFor: "Bilingual, integrated and ready to grow.",
        features: [
          "Up to 12 pages",
          "English and Bahasa Indonesia",
          "Content you can edit yourself",
          "Integrations: booking, payment links, maps",
          "Built-in FAQ assistant",
          "3 revision rounds",
          "30 days of post-launch fixes",
        ],
      },
    ],
    faqs: [
      {
        q: "Do you use WordPress or a page builder?",
        a: "No. We write the site with a modern web framework, so it stays fast and has no plugins to patch every month. If you want to edit content yourself, the Pro package includes a simple editor.",
      },
      {
        q: "Can you write the text for us?",
        a: "We polish and structure whatever you give us in every package. If you are starting from nothing, we interview you for half an hour and draft it. You approve every word before it goes live.",
      },
      {
        q: "What about the domain and hosting?",
        a: "We register or connect the domain in your name and deploy to hosting that suits the site. Most small sites run comfortably on a free tier. Anything paid is billed at cost and agreed first.",
      },
      {
        q: "Can you rebuild our existing site?",
        a: "Yes. We move the content worth keeping, set up redirects so Google does not lose your pages, and retire the old one.",
      },
    ],
    work: ["eye-of-garuda", "disaster-ops", "adammucoffa", "cyber-attack-map-id"],
  },
  {
    slug: "ai-chatbots",
    number: "02",
    name: "AI chatbots",
    shortName: "Chatbots",
    icon: "chat",
    headline: { lead: "An assistant that answers", em: "while you sleep." },
    tagline: "On WhatsApp or your website, in your voice, from your own information.",
    summary:
      "A chatbot trained on your price list, catalogue and policies. It answers the questions you get forty times a day, collects orders and leads, and hands the conversation to you when a human is needed.",
    summaryId:
      "Chatbot AI untuk WhatsApp atau website yang menjawab dari daftar harga, katalog, dan FAQ bisnis Anda, lalu mencatat order dan lead.",
    billing: "project",
    timeline: "4 days to 4 weeks",
    deliverables: [
      {
        title: "Grounded in your content",
        text: "It answers from your FAQ, price list and documents. When the answer is not there, it says so and offers a human. No invented prices.",
      },
      {
        title: "WhatsApp and web",
        text: "A widget on your website, a WhatsApp Business number, or both, sharing one brain.",
      },
      {
        title: "Orders and leads captured",
        text: "Names, needs and order details land in a Google Sheet or your inbox, ready to follow up.",
      },
      {
        title: "Human handoff",
        text: "Complaints, negotiations and anything sensitive are passed to you along with the conversation so far.",
      },
      {
        title: "Two languages",
        text: "Replies in Bahasa Indonesia or English, matching whoever is asking.",
      },
      {
        title: "Tuned after launch",
        text: "We read real transcripts during the tuning period and fix the answers that missed.",
      },
    ],
    fit: [
      "Your team answers the same questions about price, stock and opening hours all day.",
      "Enquiries arrive at night and are cold by morning.",
      "You want to take orders or bookings without hiring another admin.",
    ],
    packages: [
      {
        tier: "starter",
        label: "Starter",
        name: "Website assistant",
        price: 111_000,
        meta: "4–6 working days",
        bestFor: "Your FAQ answered on your site, day and night.",
        features: [
          "Chat widget for your website",
          "Trained on up to 50 questions or pages",
          "Your tone of voice and brand colours",
          "Fallback to your contact channel",
          "Bahasa Indonesia and English",
          "14 days of tuning",
        ],
      },
      {
        tier: "growth",
        label: "Growth",
        name: "WhatsApp + web",
        price: 222_000,
        meta: "10–14 working days",
        bestFor: "Sell and support where your customers already are.",
        featured: true,
        features: [
          "WhatsApp Business and website widget",
          "Trained on up to 200 questions or pages",
          "Lead and order capture to Google Sheets",
          "Human handoff with notifications",
          "Monthly conversation summary",
          "30 days of tuning",
        ],
      },
      {
        tier: "pro",
        label: "Pro",
        name: "Connected assistant",
        price: 333_000,
        meta: "3–4 weeks",
        bestFor: "Answers from live stock, orders and bookings.",
        features: [
          "Everything in Growth",
          "Live data: stock, order status, bookings",
          "Multi-step flows: quotes, bookings, reorders",
          "Admin page to update its knowledge",
          "Extra channel: Telegram or Discord",
          "60 days of tuning",
        ],
      },
    ],
    faqs: [
      {
        q: "Will it make things up?",
        a: "It is built not to. Answers come from content you approve, and the assistant is instructed to say it does not know rather than guess. The one on this site works the same way: ask it something we never wrote down.",
      },
      {
        q: "What does it cost to run each month?",
        a: "Two usage costs sit outside our fee: the AI model and, for WhatsApp, Meta's conversation charges. We estimate both in your blueprint before you commit, and both are billed at cost with no markup.",
      },
      {
        q: "Do I need a new WhatsApp number?",
        a: "WhatsApp automation runs on Meta's WhatsApp Business Platform. Depending on your setup that means a dedicated number or connecting the one you already use. We check which applies and handle the registration with you.",
      },
      {
        q: "What happens when it cannot answer?",
        a: "It tells the customer plainly and offers your contact channel. From the Growth package up, it also notifies you with the transcript so you can step in.",
      },
    ],
    work: ["talk-to-the-data", "adammucoffa", "eye-of-garuda", "discord-ai-partner"],
  },
  {
    slug: "data-dashboards",
    number: "03",
    name: "Data dashboards",
    shortName: "Dashboards",
    icon: "chart",
    headline: { lead: "Your numbers on one screen,", em: "always current." },
    tagline: "Sales, stock and cash flow, without anyone opening Excel.",
    summary:
      "We connect the spreadsheets and exports you already have, clean them up, and turn them into a dashboard you can read on your phone before the shop opens.",
    summaryId: "Dashboard penjualan, stok, dan keuangan dari Excel atau Google Sheets yang ter-update otomatis.",
    billing: "project",
    timeline: "4 days to 4 weeks",
    deliverables: [
      {
        title: "Works with what you have",
        text: "Excel, Google Sheets, POS and marketplace exports, or a database. Your team keeps recording things the way they do now.",
      },
      {
        title: "Clean data in, clear charts out",
        text: "A clean-up step catches typos, duplicates and missing dates before they bend a chart.",
      },
      {
        title: "The numbers that matter",
        text: "Revenue, margin, best sellers, slow stock and trends, chosen with you rather than every chart we could draw.",
      },
      {
        title: "Refreshes itself",
        text: "Updates on a schedule, so Monday's meeting starts with Monday's numbers.",
      },
      {
        title: "Built for the phone",
        text: "The owner's view fits one thumb. The detail is one tap deeper.",
      },
      {
        title: "Every number explained",
        text: "A short glossary says how each figure is calculated, so nobody argues about definitions.",
      },
    ],
    fit: [
      "Month-end means a day of copy-paste between spreadsheets.",
      "You find out a product ran out after your customers do.",
      "You have years of sales data and no easy way to see the pattern.",
    ],
    packages: [
      {
        tier: "starter",
        label: "Starter",
        name: "Single view",
        price: 111_000,
        meta: "4–6 working days",
        bestFor: "One source, one page, the essentials.",
        features: [
          "1 data source",
          "1 page with up to 6 charts and KPIs",
          "Date and category filters",
          "Daily refresh",
          "Phone-friendly layout",
          "14 days of post-launch fixes",
        ],
      },
      {
        tier: "growth",
        label: "Growth",
        name: "Operations dashboard",
        price: 222_000,
        meta: "8–12 working days",
        bestFor: "Sales, stock and finance in one place.",
        featured: true,
        features: [
          "Up to 3 data sources",
          "Up to 4 pages",
          "Automatic clean-up and refresh",
          "Login for your team",
          "Weekly summary by email",
          "30 days of post-launch fixes",
        ],
      },
      {
        tier: "pro",
        label: "Pro",
        name: "Data platform",
        price: 333_000,
        meta: "3–4 weeks",
        bestFor: "A proper pipeline behind the charts.",
        features: [
          "Central database and scheduled pipeline",
          "Role-based access",
          "Alerts when a number crosses a line",
          "Sales or stock forecasts",
          "Ask-your-data assistant",
          "60 days of post-launch fixes",
        ],
      },
    ],
    faqs: [
      {
        q: "Our data is a mess. Is that a problem?",
        a: "It is the normal starting point. Cleaning is part of the job, and we show you what we fixed so the source can improve over time.",
      },
      {
        q: "Where does our data live?",
        a: "In accounts you own. For small setups that can be the Google Sheet you already use; for larger ones, a database we set up in your name. We keep no copy after handover unless you are on a care plan.",
      },
      {
        q: "Can we ask questions in plain language?",
        a: "Yes, in the Pro package. We have built this before: Talk to the Data answers questions across dozens of datasets and shows the rows behind every number.",
      },
      {
        q: "Do we need Power BI or Tableau licences?",
        a: "No. Dashboards are built with open-source tools, so there is no per-user licence fee.",
      },
    ],
    work: ["dc-impact-dashboard", "garuda-ledger", "strait-watch", "talk-to-the-data"],
  },
  {
    slug: "automation",
    number: "04",
    name: "Workflow automation",
    shortName: "Automation",
    icon: "flow",
    headline: { lead: "The copy-paste work,", em: "done before you wake up." },
    tagline: "Reports, invoices and recaps that run themselves.",
    summary:
      "Every business has jobs that are the same every day: a report, a recap, an invoice, a stock check. We turn those into scripts that run on schedule, log what they did and tell you when something looks wrong.",
    summaryId: "Otomasi kerjaan rutin: laporan harian, invoice, rekap order ke Google Sheets, dan peringatan stok.",
    billing: "project",
    timeline: "3 days to 4 weeks",
    deliverables: [
      {
        title: "Reports on autopilot",
        text: "Daily or weekly numbers compiled and sent to your inbox or team chat at the hour you choose.",
      },
      {
        title: "Documents generated",
        text: "Invoices, receipts and quotes produced from a form or a sheet, numbered and saved as PDF.",
      },
      {
        title: "Orders recapped",
        text: "Orders from chat, forms or marketplaces collected into one Google Sheet instead of five tabs and a notebook.",
      },
      {
        title: "Alerts that matter",
        text: "Low stock, a late payment or an unusual day flagged while there is still time to act.",
      },
      {
        title: "Logged and monitored",
        text: "Every run is recorded. If a step fails, you get a notification instead of a silent gap.",
      },
      {
        title: "Documented",
        text: "A plain-language note on what each automation does, where it runs and how to pause it.",
      },
    ],
    fit: [
      "Someone on your team spends an hour a day moving data between apps.",
      "Reports are late or skipped whenever that person is away.",
      "Mistakes in manual invoices or recaps cost you money or face.",
    ],
    packages: [
      {
        tier: "starter",
        label: "Starter",
        name: "One workflow",
        price: 111_000,
        meta: "3–5 working days",
        bestFor: "Fix the single most annoying task.",
        features: [
          "1 automated workflow",
          "Up to 2 connected apps",
          "Runs on a schedule or a trigger",
          "Failure notifications",
          "Plain-language documentation",
          "14 days of post-launch fixes",
        ],
      },
      {
        tier: "growth",
        label: "Growth",
        name: "Workflow pack",
        price: 222_000,
        meta: "8–12 working days",
        bestFor: "Give an admin their mornings back.",
        featured: true,
        features: [
          "Up to 4 workflows",
          "Up to 5 connected apps",
          "PDF invoices, receipts and quotes",
          "Run log in Google Sheets",
          "Staff walkthrough",
          "30 days of post-launch fixes",
        ],
      },
      {
        tier: "pro",
        label: "Pro",
        name: "Operations suite",
        price: 333_000,
        meta: "3–4 weeks",
        bestFor: "Back-office routines, end to end.",
        features: [
          "Up to 10 workflows",
          "Custom integrations through APIs",
          "Central status dashboard",
          "Alerts by email or chat",
          "Process mapping workshop",
          "60 days of post-launch fixes",
        ],
      },
    ],
    faqs: [
      {
        q: "What can be automated?",
        a: "A good rule: if you can write the steps on paper and they are the same each time, it can probably be automated. Tell us the task and we will say honestly whether it is worth it.",
      },
      {
        q: "Does this replace my staff?",
        a: "It replaces the dullest hour of their day. The judgement calls stay with people.",
      },
      {
        q: "What if an app changes and the automation breaks?",
        a: "Failures trigger a notification instead of passing silently. Fixes are free during the post-launch window and covered afterwards by a care plan.",
      },
      {
        q: "Where do the automations run?",
        a: "On cloud services registered to you. Many small workflows fit inside free tiers. Paid usage is billed at cost and estimated upfront.",
      },
    ],
    work: ["cyber-attack-map-id", "garuda-ledger", "disaster-ops"],
  },
  {
    slug: "care-plans",
    number: "05",
    name: "Monthly care",
    shortName: "Care",
    icon: "shield",
    headline: { lead: "Launch day is not", em: "the last day." },
    tagline: "Hosting, updates, backups and small changes, handled every month.",
    summary:
      "Websites, chatbots and automations need looking after: updates, backups, a price that changed, a new product. A care plan makes all of that someone's job, and that someone built the thing.",
    summaryId: "Perawatan bulanan: hosting, update, backup, dan perubahan kecil ditangani setiap bulan.",
    billing: "monthly",
    timeline: "Month to month",
    deliverables: [
      {
        title: "Kept online",
        text: "Uptime monitoring, SSL renewals and hosting looked after. If the site goes down, we hear before you do.",
      },
      {
        title: "Kept safe",
        text: "Security and dependency updates applied, and backups taken on schedule.",
      },
      {
        title: "Kept current",
        text: "Monthly hours for the small changes: new prices, photos, a page, an extra chatbot answer.",
      },
      {
        title: "Kept honest",
        text: "From the Growth plan up, a short monthly report: what we did, how things performed, what we would do next.",
      },
      {
        title: "A known response time",
        text: "You know how fast we reply before you ever need us.",
      },
      {
        title: "No lock-in",
        text: "Cancel with 30 days' notice. Everything stays in your accounts either way.",
      },
    ],
    fit: [
      "Nobody on your team is technical, and you would like to keep it that way.",
      "You want changes done in days, not whenever a freelancer resurfaces.",
      "The site or chatbot matters to your sales and cannot quietly break.",
    ],
    packages: [
      {
        tier: "starter",
        label: "Essential",
        name: "Essential care",
        price: 111_000,
        meta: "Reply within 2 working days",
        bestFor: "Keeps a small site safe and online.",
        features: [
          "Hosting and SSL management",
          "Uptime monitoring",
          "Security and dependency updates",
          "Monthly backup",
          "1 hour of changes per month",
          "Reply within 2 working days",
        ],
      },
      {
        tier: "growth",
        label: "Growth",
        name: "Growth care",
        price: 222_000,
        meta: "Reply within 1 working day",
        bestFor: "For sites and chatbots that change often.",
        featured: true,
        features: [
          "Everything in Essential",
          "Weekly backups",
          "3 hours of changes per month",
          "Chatbot knowledge updates",
          "Monthly performance report",
          "Reply within 1 working day",
        ],
      },
      {
        tier: "pro",
        label: "Priority",
        name: "Priority care",
        price: 333_000,
        meta: "Same-day reply on working days",
        bestFor: "When it is part of how you sell.",
        features: [
          "Everything in Growth",
          "Daily backups",
          "8 hours of changes or new features",
          "Quarterly planning call",
          "Priority bug fixes",
          "Same-day reply on working days",
        ],
      },
    ],
    faqs: [
      {
        q: "Is a care plan mandatory?",
        a: "No. Every project is handed over complete, with the accounts in your name. A care plan is for owners who would rather not think about it.",
      },
      {
        q: "What counts as a change?",
        a: "Anything that fits the monthly hours: text, images, prices, a new section, an extra chatbot answer, a tweak to a report. Bigger work gets its own fixed quote.",
      },
      {
        q: "Do unused hours roll over?",
        a: "Hours reset each month, which is what keeps the plans affordable. If you have a busy month coming, tell us and we will plan around it.",
      },
      {
        q: "Can you look after something you did not build?",
        a: "Usually, after a short review of how it was made. If it is too fragile to maintain responsibly, we will say so.",
      },
      {
        q: "Is hosting included?",
        a: "Managing it is. Most small sites sit comfortably in a free hosting tier. When a paid tier is needed, it is billed at cost with no markup.",
      },
    ],
    work: ["cyber-attack-map-id", "disaster-ops", "garuda-ledger"],
  },
];

export const projectServices = services.filter((service) => service.billing === "project");
export const carePlans = services.find((service) => service.billing === "monthly")!;

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function startingPrice(service: Service): number {
  return Math.min(...service.packages.map((pack) => pack.price));
}

/** Things every project package includes, whatever the tier. */
export const alwaysIncluded = [
  { title: "A fixed price in writing", text: "The blueprint lists scope, price and date. No hourly meter running in the background." },
  { title: "A private preview link", text: "You watch the work take shape from the first days instead of waiting for a big reveal." },
  { title: "Accounts in your name", text: "Domain, hosting, data and code belong to you from day one. Nothing is held hostage." },
  { title: "Handover you can follow", text: "A short written guide and a walkthrough call, in plain language." },
  { title: "A fix window after launch", text: "Between 14 and 60 days, depending on the package, when anything we got wrong is fixed for free." },
  { title: "Direct line to the builders", text: "You talk to the two people doing the work. Nobody relays messages." },
];

/* ---------- Indonesian ---------- */


type Lang = "en" | "id";

function translate(service: Service): Service {
  const text = servicesId[service.slug];
  if (!text) return service;
  return {
    ...service,
    ...text,
    packages: service.packages.map((pack, index) => ({ ...pack, ...text.packages[index]! })),
  };
}

const servicesIdList: Service[] = services.map(translate);

export function servicesFor(lang: Lang): Service[] {
  return lang === "id" ? servicesIdList : services;
}

export function getServiceFor(lang: Lang, slug: string): Service | undefined {
  return servicesFor(lang).find((service) => service.slug === slug);
}

export function projectServicesFor(lang: Lang): Service[] {
  return servicesFor(lang).filter((service) => service.billing === "project");
}

export function carePlansFor(lang: Lang): Service {
  return servicesFor(lang).find((service) => service.billing === "monthly")!;
}

export function alwaysIncludedFor(lang: Lang) {
  return lang === "id" ? alwaysIncludedId : alwaysIncluded;
}
