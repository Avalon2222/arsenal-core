import assert from "node:assert/strict";
import { test } from "node:test";
import { detectLang, quickAnswer } from "../src/lib/chat/answer.ts";
import { originAllowed, rateLimit, LIMIT_PER_WINDOW } from "../src/lib/chat/guard.ts";
import { knowledgeText, systemPrompt } from "../src/lib/chat/knowledge.ts";
import { services } from "../src/content/services.ts";
import { work } from "../src/content/work.ts";
import { formatIDR, formatIDRShort } from "../src/lib/format.ts";

const cases: [string, string][] = [
  ["How much is a landing page?", "price:websites"],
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
  assert.match(quickAnswer("berapa harga website?").reply, /Rp 2,5 jt/);
  assert.match(quickAnswer("how much is a website?").reply, /Rp 2,500,000/);
});

test("replies never contain placeholders or empty links", () => {
  const questions = cases.map(([question]) => question).concat(["halo", "berapa harganya?", "cara bayar gimana?", "contoh karya?", "siapa kalian?"]);
  for (const question of questions) {
    const { reply } = quickAnswer(question);
    assert.ok(reply.length > 20, question);
    assert.doesNotMatch(reply, /undefined|NaN|\]\(\)|\[\]/, question);
  }
});

test("prices are formatted for both languages", () => {
  assert.equal(formatIDR(2_500_000), "Rp 2,500,000");
  assert.equal(formatIDRShort(2_500_000), "Rp 2,5 jt");
  assert.equal(formatIDRShort(12_000_000), "Rp 12 jt");
  assert.equal(formatIDRShort(350_000), "Rp 350 rb");
});

test("every service has three packages, in ascending price, and real work", () => {
  const slugs = new Set(work.map((item) => item.slug));
  for (const service of services) {
    assert.equal(service.packages.length, 3, service.slug);
    assert.deepEqual(service.packages.map((pack) => pack.tier), ["starter", "growth", "pro"], service.slug);
    assert.ok(service.packages[0]!.price < service.packages[1]!.price && service.packages[1]!.price < service.packages[2]!.price, service.slug);
    assert.equal(service.packages.filter((pack) => pack.featured).length, 1, service.slug);
    for (const slug of service.work) assert.ok(slugs.has(slug), `${service.slug} → ${slug}`);
  }
  const serviceSlugs = new Set(services.map((service) => service.slug));
  for (const item of work) {
    for (const slug of item.services) assert.ok(serviceSlugs.has(slug), `${item.slug} → ${slug}`);
    assert.ok(item.live || item.code, item.slug);
  }
});

test("the knowledge block covers every service and price", () => {
  const text = knowledgeText();
  for (const service of services) {
    assert.ok(text.includes(service.name), service.name);
    for (const pack of service.packages) assert.ok(text.includes(formatIDR(pack.price)), pack.name);
  }
  assert.ok(systemPrompt().length < 24_000);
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
