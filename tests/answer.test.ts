import assert from "node:assert/strict";
import { test } from "node:test";
import { detectLang, quickAnswer } from "../src/lib/chat/answer.ts";
import { originAllowed, rateLimit, LIMIT_PER_WINDOW } from "../src/lib/chat/guard.ts";
import { knowledgeText, systemPrompt } from "../src/lib/chat/knowledge.ts";
import { services } from "../src/content/services.ts";
import { site, siteFor } from "../src/content/site.ts";
import { conceptCases } from "../src/content/cases/index.ts";
import { BUNDLES, CARE, CARE_YEAR, CURRENCIES, formatMoney, REVISIONS, SINGLE, VIDEO } from "../src/content/pricing.ts";
import { conceptWorkFor, mainWorkFor, work } from "../src/content/work.ts";

const cases: [string, string][] = [
  ["How much is a landing page?", "price:websites"],
  ["What is in a website package?", "price:websites"],
  ["Apa isi paket chatbot?", "price:ai-chatbots"],
  ["Chatbot WhatsApp bisa apa saja?", "service:ai-chatbots"],
  ["What can a WhatsApp chatbot do?", "service:ai-chatbots"],
  ["berapa harga chatbot whatsapp?", "price:ai-chatbots"],
  ["How long does a dashboard take?", "time:data-dashboards"],
  ["berapa lama bikin website?", "time:websites"],
  ["Can you automate our daily reports?", "service:automation"],
  ["Do you offer maintenance?", "service:care-plans"],
  ["What services do you offer?", "services"],
  ["How does payment work?", "payment"],
  ["Do I own the source code?", "ownership"],
  ["Can I see your portfolio?", "work"],
  ["Who is behind this studio?", "team"],
  ["Where are you based?", "location"],
  ["How do I contact you?", "contact"],
  ["Can I WhatsApp you? What's your number?", "contact"],
  ["Are you a bot?", "identity"],
  ["Any discount?", "discount"],
  ["hello", "greeting"],
  ["thanks!", "thanks"],
  ["What is the capital of France?", "unknown"],
  ["saya punya toko baju, butuh chatbot", "service:ai-chatbots"],
  ["Is there a chatbot on your site?", "service:ai-chatbots"],
  ["kamu bisa bikin bot telegram?", "service:ai-chatbots"],
  ["What are your prices?", "price"],
  ["how does it work?", "process"],
  ["Do you use WordPress?", "tech"],
  ["bisa bikin video reels buat tiktok?", "service:promo-videos"],
  ["berapa harga paket pillar?", "price"],
  ["Which package should I pick?", "recommend"],
];

for (const [question, topic] of cases) {
  test(`"${question}" → ${topic}`, () => {
    assert.equal(quickAnswer(question).topic, topic);
  });
}

test("a bare follow-up uses the service from earlier messages", () => {
  assert.equal(quickAnswer("how much?", ["tell me about dashboards"]).topic, "price:data-dashboards");
  assert.equal(quickAnswer("how much?").topic, "price");
});

test("answers follow the visitor's language", () => {
  assert.equal(detectLang("berapa harga website?"), "id");
  assert.equal(detectLang("how much is a website?"), "en");
  assert.match(quickAnswer("berapa harga website?").reply, /penyusun paket/);
  assert.match(quickAnswer("how much is a website?").reply, /package builder/);
});

test("replies never contain placeholders or empty links", () => {
  const questions = cases.map(([question]) => question).concat(["halo", "berapa harganya?", "cara bayar gimana?", "contoh karya?", "siapa kalian?"]);
  for (const question of questions) {
    const { reply } = quickAnswer(question);
    assert.ok(reply.length > 20, question);
    assert.doesNotMatch(reply, /undefined|NaN|\]\(\)|\[\]/, question);
  }
});

test("the quick answers state the published prices, exactly, with the launch note", () => {
  assert.match(quickAnswer("How much is a landing page?").reply, /\*\*\$55\*\*/);
  assert.match(quickAnswer("How much is a landing page?").reply, /~~\$249~~/);
  assert.match(quickAnswer("berapa harga chatbot whatsapp?").reply, /Rp 1\.999\.999/);
  assert.match(quickAnswer("berapa harga chatbot whatsapp?").reply, /10 klien pertama/);
  const all = quickAnswer("What are your prices?").reply;
  for (const bundle of BUNDLES) assert.match(all, new RegExp(`\\$${bundle.price.USD.launch}\\b`));
  assert.match(all, /\/build/);
  assert.match(quickAnswer("how much is a care plan?").reply, /\$25/);
  assert.match(quickAnswer("how much is a care plan?").reply, /\$209/);
  assert.match(quickAnswer("berapa harga video reels?").reply, /Rp 299\.999/);
  assert.match(quickAnswer("Any discount?").reply, /first 10 clients/);
  // Only figures from the price list ever appear in an answer.
  const prices = [...BUNDLES.map((b) => b.price), ...Object.values(SINGLE), VIDEO.one.price, VIDEO.monthly.price, CARE_YEAR];
  const allowed = Object.fromEntries(CURRENCIES.map((currency) => [currency, new Set([...prices.flatMap((price) => [price[currency].regular, price[currency].launch]), CARE.payg.perChange[currency], CARE.monthly.price[currency], REVISIONS.extra[currency], 0])]));
  for (const question of ["How much is a landing page?", "berapa harga chatbot whatsapp?", "What are your prices?", "berapa harganya?", "how much is a care plan?", "Any discount?", "revisi berapa kali?", "harga video"]) {
    for (const known of [undefined, ...CURRENCIES]) {
      const { reply } = quickAnswer(question, [], undefined, known);
      const found = [...reply.matchAll(/(IDR |Rp |US\$|\$)([\d.,]*\d)/g)].map(([, sign, figure]) => ({ currency: sign!.includes("$") ? "USD" : "IDR", value: Number(figure!.replace(/[.,]/g, "")) }));
      assert.ok(found.length, question);
      for (const { currency, value } of found) assert.ok(allowed[currency]!.has(value), `${question}: ${currency} ${value}`);
      // Never two currencies in one answer.
      assert.equal(new Set(found.map(({ currency }) => currency)).size, 1, question);
      if (known) assert.equal(found[0]!.currency, known, question);
    }
  }
  // The AI knows the same figures, in both currencies.
  for (const bundle of BUNDLES) for (const currency of CURRENCIES) assert.ok(systemPrompt().includes(formatMoney(bundle.price[currency].launch, currency, "en")), `${bundle.id} ${currency}`);
  assert.doesNotMatch(systemPrompt(), /\{\w+\}/);
  // Each price is named. Written as "regular → launch", the model once quoted the crossed-out figure as the launch price.
  assert.match(systemPrompt(), /Pillar: .* launch price IDR 2,999,999 \/ \$219 \(regular IDR 11,900,000 \/ \$849\)/);
  assert.doesNotMatch(systemPrompt(), /→/);
  assert.doesNotMatch(systemPrompt(), /not published/);
});

test("the currency follows the question, then what the visitor picked, then the language", () => {
  assert.match(quickAnswer("How much is Foundation in rupiah?", [], undefined, "USD").reply, /IDR 999,999/);
  assert.match(quickAnswer("harga paket Foundation dalam dolar berapa?").reply, /US\$79/);
  assert.match(quickAnswer("What are your prices?", [], undefined, "IDR").reply, /IDR 999,999/);
  assert.match(quickAnswer("berapa harga paketnya?").reply, /Rp 999\.999/);
  assert.match(systemPrompt("", "IDR"), /quote only IDR/);
  assert.match(systemPrompt(), /only USD in an English reply and only IDR in an Indonesian one/);
});

test("every service has priced packages and real work", () => {
  const slugs = new Set(work.map((item) => item.slug));
  for (const service of services) {
    if (service.billing === "project") {
      assert.equal(service.packages.length, 1, service.slug);
      assert.equal(service.packages[0]!.id, "base", service.slug);
      assert.deepEqual(service.packages[0]!.price, SINGLE[service.slug as keyof typeof SINGLE], service.slug);
      assert.ok(service.upgrades.length >= 3, `${service.slug} lists upgrades`);
    } else if (service.billing === "unit") {
      assert.deepEqual(service.packages.map((pack) => pack.id), ["one", "monthly"]);
      assert.deepEqual(service.packages.map((pack) => pack.period), ["once", "month"]);
    } else {
      assert.deepEqual(service.packages.map((pack) => pack.id), ["payg", "monthly", "yearly"]);
      assert.equal(service.packages[0]!.price, undefined, "pay as you go has no price of its own");
      assert.equal(service.packages.filter((pack) => pack.featured).length, 1, service.slug);
    }
    for (const slug of service.work) assert.ok(slugs.has(slug), `${service.slug} → ${slug}`);
  }
  assert.equal(services.length, 6);
  const serviceSlugs = new Set(services.map((service) => service.slug));
  for (const item of work) {
    for (const slug of item.services) assert.ok(serviceSlugs.has(slug), `${item.slug} → ${slug}`);
    assert.ok(item.live, item.slug);
  }
});

test("the knowledge block covers every service and package", () => {
  const text = knowledgeText();
  for (const service of services) {
    assert.ok(text.includes(service.name), service.name);
    for (const pack of service.packages) assert.ok(text.includes(pack.name), pack.name);
  }
  assert.ok(systemPrompt().length < 24_000);
});

test("share links and search engines get the current address", () => {
  assert.equal(site.url, "https://adfastones.com");
});

test("the portfolio links to demos only, never to source code", () => {
  for (const item of work) assert.doesNotMatch(JSON.stringify(item), /github\.com/, item.slug);
  assert.doesNotMatch(systemPrompt(), /github\.com/);
});

test("the site description does not contradict the published prices", () => {
  for (const lang of ["en", "id"] as const) assert.doesNotMatch(siteFor(lang).description, /tailored to you|sesuai kebutuhan|on request/i);
});

test("only the site's own origin may call the chat API", () => {
  const headers = (init: Record<string, string>) => new Headers(init);
  assert.equal(originAllowed(headers({ origin: "https://example.com", host: "example.com" })), true);
  assert.equal(originAllowed(headers({ origin: "https://evil.test", host: "example.com" })), false);
  assert.equal(originAllowed(headers({ host: "example.com" })), false);
  assert.equal(originAllowed(headers({ origin: "not a url", host: "example.com" })), false);
});

test("the rate limiter blocks after the limit and resets after the window", () => {
  const start = 1_000_000;
  for (let i = 0; i < LIMIT_PER_WINDOW; i += 1) assert.equal(rateLimit("10.0.0.1", start + i).blocked, false);
  assert.equal(rateLimit("10.0.0.1", start + 100).blocked, true);
  assert.equal(rateLimit("10.0.0.2", start + 100).blocked, false);
  assert.equal(rateLimit("10.0.0.1", start + 11 * 60 * 1000).blocked, false);
});

test("concept projects are labelled and tell their case study in both languages", () => {
  const slugs = work.map((item) => item.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slugs are unique");
  assert.equal(conceptWorkFor("en").length, conceptCases.length);
  for (const entry of conceptCases) {
    const en = conceptWorkFor("en").find((item) => item.slug === entry.en.slug)!;
    const id = conceptWorkFor("id").find((item) => item.slug === entry.en.slug)!;
    assert.equal(en.concept, true, entry.en.slug);
    assert.ok(en.live, `${entry.en.slug} needs a live demo`);
    for (const study of [en.caseStudy, id.caseStudy]) {
      assert.ok(study, `${entry.en.slug} needs a case study in both languages`);
      for (const part of [study.problem, study.solution, study.result]) assert.ok(part.length > 30, entry.en.slug);
    }
    assert.notEqual(en.summary, id.summary, entry.en.slug);
  }
});

test("the portfolio only shows concept projects, and every service points at real ones", () => {
  assert.ok(work.every((item) => item.concept), "only concept projects belong on the studio site");
  for (const service of services) {
    for (const slug of service.work) assert.ok(work.some((item) => item.slug === slug), `${service.slug} lists unknown work "${slug}"`);
  }
});

test("there is exactly one main project, and it comes first", () => {
  assert.equal(work.filter((item) => item.featured).length, 1);
  assert.equal(work[0]?.featured, true);
  for (const lang of ["en", "id"] as const) {
    const main = mainWorkFor(lang);
    assert.equal(main?.slug, work[0]?.slug);
    assert.ok(main?.image && main.imageAlt);
  }
});
