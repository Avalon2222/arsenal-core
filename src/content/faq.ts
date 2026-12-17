import { site } from "./site.ts";

export type Faq = { q: string; a: string };

export const generalFaqs: Faq[] = [
  {
    q: "How does payment work?",
    a: `Projects are ${site.terms.deposit}, by ${site.terms.payment}. Care plans are billed monthly and can be cancelled with ${site.terms.carePlanNotice}' notice.`,
  },
  {
    q: "Are there costs on top of the package price?",
    a: "Only third-party ones, and you see them before you commit: a domain name, paid hosting if the project needs it, WhatsApp Business Platform charges and AI usage for chatbots. All are billed at cost with no markup, and many small projects run on free tiers.",
  },
  {
    q: "Do I own what you build?",
    a: "Yes. Domain, hosting, data and source code are registered to you. After the final payment there is nothing you need our permission for.",
  },
  {
    q: "What do you need from me to start?",
    a: "A short brief, your logo and whatever content you already have: photos, price lists, the spreadsheet you want on a dashboard. We tell you exactly what is missing in the blueprint.",
  },
  {
    q: "What if I need changes after launch?",
    a: "Every package includes a post-launch window for fixes. After that, small changes are covered by a care plan and larger ones get their own fixed quote.",
  },
  {
    q: "Can you work with a system we already have?",
    a: "Often, yes. We look at it first and tell you honestly whether building on it or replacing it is the cheaper road.",
  },
  {
    q: "Do you have client references?",
    a: `${site.name} is a new studio, so the work on this site is our founders' own: products we designed, built and still run. Every one is live and most are open source, so you can judge the quality directly.`,
  },
  {
    q: "Where are you based?",
    a: `In ${site.base}. We work remotely with clients anywhere, in ${site.languages}.`,
  },
];
