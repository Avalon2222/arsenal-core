import { AREAS_ROOT } from "../content/areas.ts";
import { articlePath, articles } from "../content/articles/index.ts";
import { PROJECT_COUNT } from "../content/count.ts";
import { formatMoney, BUNDLES, pricingFor } from "../content/pricing.ts";
import type { Currency } from "../content/pricing.ts";
import { servicesFor } from "../content/services.ts";
import { foundedDate, site, whatsappDisplay } from "../content/site.ts";
import { foundersFor } from "../content/team.ts";
import { toolPath, tools } from "../content/tools.ts";
import { localize } from "./i18n.ts";

const address = (path: string, lang: "en" | "id" = "en") => `${site.url}${localize(lang, path)}`.replace(/\/$/, "");

/** The studio on one page of plain text, for assistants that read /llms.txt (llmstxt.org). Everything comes from content/. */
export function llmsText(): string {
  const both = (read: (currency: Currency) => number) => `${formatMoney(read("IDR"), "IDR", "en")} in Indonesia, ${formatMoney(read("USD"), "USD", "en")} elsewhere`;
  const names = pricingFor("en").bundles;
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `- Based in: ${site.base}. Meets clients around Bekasi and in Cirebon by appointment, and works remotely with clients anywhere.`,
    `- Founded: ${foundedDate("en")} by ${foundersFor("en").map((founder) => founder.name).join(" and ")}.`,
    `- Languages: ${site.languages}. Every page exists in English (${site.url}) and Indonesian (${address("/", "id")}).`,
    `- Contact: WhatsApp ${whatsappDisplay()}, ${site.contact.email}, or the brief form at ${address("/brief")}.`,
    `- Portfolio: ${PROJECT_COUNT} concept projects for fictional businesses, all live. They are demonstrations, not client work.`,
    "",
    "## Services",
    "",
    ...servicesFor("en").map((service) => {
      // Care after launch has several ways to pay, so no single starting price would be right.
      const first = service.billing === "monthly" ? undefined : service.packages.find((pack) => pack.price)?.price;
      return `- [${service.name}](${address(`/services/${service.slug}`)}): ${service.summary}${first ? ` Launch price from ${both((currency) => first[currency].launch)}.` : ""}`;
    }),
    "",
    "## Packages",
    "",
    ...BUNDLES.map((bundle) => `- [${names[bundle.id].name}](${address("/pricing")}): ${names[bundle.id].tagline} Launch price ${both((currency) => bundle.price[currency].launch)}.`),
    "",
    "## Free tools",
    "",
    ...tools.map((tool) => `- [${tool.en.name}](${address(toolPath(tool.slug))}): ${tool.en.card} In Indonesian: ${address(toolPath(tool.slug), "id")}`),
    "",
    "## Key pages",
    "",
    `- [Portfolio](${address("/work")}): every concept project with its live demo.`,
    `- [Prices](${address("/pricing")}): all packages and single services.`,
    `- [How it works](${address("/how-it-works")}): the six stages of a project.`,
    `- [Studio profile](${address("/profile")}): facts about the studio with sources.`,
    `- [Service area](${address(AREAS_ROOT)}): pages per city and kind of business.`,
    "",
    "## Articles",
    "",
    ...articles.map((article) => `- [${article.id.title}](${address(articlePath(article.slug), "id")}): ${article.en.title}. English: ${address(articlePath(article.slug))}`),
    "",
  ];
  return lines.join("\n");
}
