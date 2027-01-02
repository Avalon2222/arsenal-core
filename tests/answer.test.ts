import assert from "node:assert/strict";
import { test } from "node:test";
import { detectLang, quickAnswer } from "../src/lib/chat/answer.ts";
import { originAllowed, rateLimit, LIMIT_PER_WINDOW } from "../src/lib/chat/guard.ts";
import { focusFor, knowledgeText, systemPrompt } from "../src/lib/chat/knowledge.ts";
import { detectIndustry, industries } from "../src/content/industries.ts";
import { services } from "../src/content/services.ts";
import { foundedDate, site, siteFor } from "../src/content/site.ts";
import { conceptCases } from "../src/content/cases/index.ts";
import { BUNDLES, CARE, CARE_YEAR, CURRENCIES, formatMoney, POSTS, REVISIONS, SINGLE, SOCIAL, VIDEO } from "../src/content/pricing.ts";
import { visionFor } from "../src/content/vision.ts";
import { conceptWorkFor, demoLink, mainWorkFor, work } from "../src/content/work.ts";

const cases: [string, string][] = [
  ["How much is a landing page?", "price:websites"],
  ["What is in a website package?", "price:websites"],
  ["Apa isi paket chatbot?", "price:ai-chatbots"],
  ["Chatbot WhatsApp bisa apa saja?", "service:ai-chatbots"],
  ["What can a WhatsApp chatbot do?", "service:ai-chatbots"],
  ["berapa harga chatbot whatsapp?", "price:ai-chatbots"],
  ["How long does a dashboard take?", "time:data-dashboards"],
  ["How much is data analytics & dashboard?", "price:data-dashboards"],
  ["Berapa harga workflow optimization?", "price:automation"],
  ["Berapa lama bikin otomasi?", "time:automation"],
  ["berapa lama bikin website?", "time:websites"],
  ["Can you automate our daily reports?", "service:automation"],
  ["Do you offer maintenance?", "service:care-plans"],
  ["What services do you offer?", "services"],
  ["How does payment work?", "payment"],
  ["Do I own the source code?", "ownership"],
  ["Can I see your portfolio?", "work"],
  ["Who is behind this studio?", "team"],
  ["Where are you based?", "location"],
  ["What is your vision and mission?", "vision"],
  ["apa visi misi adfa stones?", "vision"],
  ["visinya apa kak?", "vision"],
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
  ["berapa harga AI Content?", "price:promo-videos"],
  ["how much is AI content?", "price:promo-videos"],
  ["bisa bikin foto buat postingan?", "service:promo-videos"],
  ["berapa harga foto produk?", "price:promo-videos"],
  ["berapa harga 5 postingan?", "price:promo-videos"],
  ["bisa bikin postingan biasa buat ig?", "service:promo-videos"],
  ["can you post for us every day?", "service:social-media"],
  ["bisa kelola postingan harian instagram kami?", "service:social-media"],
  ["can you make content every day for our account?", "service:social-media"],
  ["berapa harga admin sosmed sebulan?", "price:social-media"],
  ["can you manage our instagram and tiktok daily?", "service:social-media"],
  ["berapa harga paket pillar?", "package:pillar"],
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

test("a message that shows no language takes that of the conversation, then of the page", () => {
  assert.equal(detectLang("Alamat kantornya di mana?"), "id");
  assert.equal(detectLang("gua punya laundry di depok, enaknya ambil paket apa?"), "id");
  assert.equal(detectLang("website?"), "en");
  assert.equal(detectLang("website?", "id"), "id");
  assert.equal(quickAnswer("website?", [], undefined, { pageLang: "id" }).lang, "id");
  assert.equal(quickAnswer("website?", ["berapa harga chatbot?"], undefined, { pageLang: "en" }).lang, "id");
  assert.equal(quickAnswer("chatbot", ["how much is a website?"], undefined, { pageLang: "id" }).lang, "en");
  assert.equal(quickAnswer("Where is your office?", [], undefined, { pageLang: "id" }).lang, "en");
});

test("Indonesian answers hold no English leftovers, and the other way round", () => {
  const indonesian = ["berapa harga video reels?", "berapa harga perawatan?", "berapa lama bikin website?", "berapa harga chatbot whatsapp?", "apa saja layanan kalian?", "berapa lama pengerjaannya?", "Alamat kantornya di mana?", "berapa harganya?"];
  for (const question of indonesian) {
    const { reply, lang } = quickAnswer(question);
    assert.equal(lang, "id", question);
    assert.doesNotMatch(reply, /videos a month|Cancel any time|working days|weeks\b|Reply within|per month|per year|one-time|first month|IDR \d/i, question);
  }
  for (const question of ["How much are promo videos?", "how much is a care plan?", "How long does a website take?", "What services do you offer?"]) {
    const { reply, lang } = quickAnswer(question);
    assert.equal(lang, "en", question);
    assert.doesNotMatch(reply, /hari kerja|per bulan|sekali bayar|Rp \d|Berhenti kapan saja/i, question);
  }
});

test("the questions the audit caught are answered, in the visitor's language", () => {
  // An office address: Indonesian, about where the studio works, with a way to reach a person.
  const office = quickAnswer("Alamat kantornya di mana?");
  assert.equal(office.topic, "location");
  assert.match(office.reply, /remote/);
  assert.match(office.reply, /wa\.me\/6285121621133/);

  // A kind of business and "which package": advice for that business, not the price list of the last topic.
  const laundry = quickAnswer("gua punya laundry di depok, enaknya ambil paket apa?", ["berapa harga video promosi?"]);
  assert.equal(laundry.topic, "recommend");
  assert.equal(laundry.lang, "id");
  assert.match(laundry.reply, /laundry/);
  assert.match(laundry.reply, /\*\*Pillar\*\*/);
  assert.match(laundry.reply, /Rp 2\.999\.999/);
  assert.doesNotMatch(laundry.reply, /video/i);
  assert.match(quickAnswer("I run a dental clinic, which package fits?").reply, /clinic/);

  // A sum: the pieces against the package that holds them.
  const sum = quickAnswer("Foundation ditambah chatbot dibanding Pillar, murah mana?");
  assert.equal(sum.topic, "compare");
  assert.match(sum.reply, /\*\*Pillar\*\* lebih murah/);
  assert.match(sum.reply, /Rp 3\.499\.998/);
  assert.match(sum.reply, /hemat Rp 499\.999/);
  assert.match(quickAnswer("is Keystone cheaper than Pillar plus automation?").reply, /\*\*Keystone\*\* is cheaper/);
  assert.match(quickAnswer("website sama chatbot berapa?").reply, /Rp 3\.199\.998/);
  assert.match(quickAnswer("website sama chatbot berapa?").reply, /\*\*Pillar\*\*/);
  const sideBySide = quickAnswer("bedanya foundation sama pillar apa?");
  assert.equal(sideBySide.topic, "compare");
  assert.match(sideBySide.reply, /Selisihnya Rp 2\.000\.000/);
  assert.equal(quickAnswer("Pillar itu isinya apa?").topic, "package:pillar");

  // Revisions per service: a video has one round, a project two.
  const video = quickAnswer("Video dapat berapa kali revisi?");
  assert.equal(video.topic, "changes");
  assert.match(video.reply, /1 putaran revisi/);
  assert.match(quickAnswer("revisi website berapa kali?").reply, /2 putaran revisi/);
  assert.match(quickAnswer("How many revisions do I get?").reply, /2 revision rounds/);

  // Outside what is written down: say so, and hand over to a person.
  const unknown = quickAnswer("Apakah kalian menerima pembayaran pakai kripto dogecoin?");
  assert.match(quickAnswer("What is the capital of France?").reply, /wa\.me/);
  assert.doesNotMatch(unknown.reply, /undefined/);
  // On WhatsApp itself nobody is sent to WhatsApp.
  assert.doesNotMatch(quickAnswer("Alamat kantornya di mana?", [], undefined, { onWhatsapp: true }).reply, /wa\.me/);
  assert.doesNotMatch(quickAnswer("saya punya laundry, cocoknya paket apa?", [], undefined, { onWhatsapp: true }).reply, /wa\.me/);
});

test("a follow-up only borrows the earlier subject when it has none of its own", () => {
  assert.equal(quickAnswer("berapa harganya?", ["berapa harga video promosi?"]).topic, "price:promo-videos");
  assert.equal(quickAnswer("saya punya kafe di bandung, berapa harga paketnya ya kira kira?", ["berapa harga video promosi?"]).topic, "price");
  assert.equal(quickAnswer("revisinya berapa kali?", ["mau bikin video reels"]).topic, "changes");
  assert.match(quickAnswer("revisinya berapa kali?", ["mau bikin video reels"]).reply, /1 putaran revisi/);
});

test("every kind of business points to a real package and real projects", () => {
  const slugs = new Set(work.map((item) => item.slug));
  const seen = new Set<string>();
  for (const industry of industries) {
    assert.ok(BUNDLES.some((bundle) => bundle.id === industry.bundle), industry.id);
    assert.ok(industry.work.length >= 2, industry.id);
    for (const slug of industry.work) assert.ok(slugs.has(slug), `${industry.id} → ${slug}`);
    for (const word of industry.words) {
      assert.equal(word, word.toLowerCase().trim(), word);
      assert.ok(!seen.has(word), `"${word}" is listed twice`);
      seen.add(word);
    }
    for (const lang of ["en", "id"] as const) {
      assert.ok(industry.name[lang].length > 3 && industry.why[lang].length > 40, `${industry.id} ${lang}`);
      assert.doesNotMatch(industry.why[lang], /\.$/, "the reason is a clause; the answer adds the full stop");
    }
  }
  assert.equal(detectIndustry("gua punya laundry di depok")?.id, "laundry");
  assert.equal(detectIndustry("We run a coffee shop in Bandung")?.id, "food");
  assert.equal(detectIndustry("usaha kos-kosan 20 kamar")?.id, "property");
  assert.equal(detectIndustry("how much is a website?"), undefined);
  assert.equal(detectIndustry("of course, tell me about training the chatbot"), undefined);
});

test("the prompt carries what the conversation needs, at half the size", () => {
  const full = systemPrompt().length;
  for (const messages of [["halo"], ["berapa harga website?"], ["gua punya laundry di depok, enaknya ambil paket apa?"], ["how much are videos?", "and care?", "and a website?"]]) {
    const focus = focusFor(messages);
    const prompt = systemPrompt("", focus);
    // Each project adds about 70 characters to the list of demos; the limit follows the portfolio, with a little room.
    assert.ok(prompt.length < 16_300, `${messages.at(-1)}: ${prompt.length}`);
    assert.ok(prompt.length < full * 0.72, `${messages.at(-1)}: ${prompt.length} of ${full}`);
    // Whatever is left out, the prices, every service and every project are still named.
    for (const bundle of BUNDLES) assert.ok(prompt.includes(formatMoney(bundle.price.IDR.launch, "IDR", "en")));
    for (const service of services) assert.ok(prompt.includes(`/services/${service.slug}`), service.slug);
    for (const item of work) assert.ok(prompt.includes(item.live), item.slug);
  }
  assert.deepEqual(focusFor(["berapa harga website?"]).services, ["websites"]);
  assert.equal(focusFor(["how much are videos?", "and care?", "and a website?"]).services[0], "websites", "the newest subject is kept");
  assert.match(systemPrompt("", focusFor(["berapa harga chatbot whatsapp?"])), /AI chatbots \(page: \/services\/ai-chatbots\)\n[^\n]+\n  What you get:[^\n]+\n[^\n]+\n  Upgrades, priced in the blueprint:/);
  assert.match(systemPrompt("", focusFor(["gua punya laundry"])), /THIS VISITOR'S BUSINESS/);
  assert.doesNotMatch(systemPrompt(), /THIS VISITOR'S BUSINESS/);
  // The part that is the same for everyone comes first, so a provider can reuse it between visitors.
  const a = systemPrompt("", focusFor(["berapa harga website?"]));
  const b = systemPrompt("", focusFor(["siapa foundernya?"]));
  let same = 0;
  while (same < a.length && a[same] === b[same]) same += 1;
  assert.ok(same > 8000, `shared start: ${same}`);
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
  assert.match(quickAnswer("berapa harga chatbot whatsapp?").reply, /Rp 2\.499\.999/);
  assert.match(quickAnswer("berapa harga chatbot whatsapp?").reply, /10 klien pertama/);
  const all = quickAnswer("What are your prices?").reply;
  for (const bundle of BUNDLES) assert.match(all, new RegExp(`\\$${bundle.price.USD.launch}\\b`));
  assert.match(all, /\/build/);
  assert.match(quickAnswer("how much is a care plan?").reply, /\$25/);
  assert.match(quickAnswer("how much is a care plan?").reply, /\$209/);
  assert.match(quickAnswer("berapa harga video reels?").reply, /Rp 299\.999/);
  assert.match(quickAnswer("Any discount?").reply, /first 10 clients/);
  // Only figures from the price list ever appear in an answer.
  const prices = [...BUNDLES.map((b) => b.price), ...Object.values(SINGLE), VIDEO.one.price, VIDEO.monthly.price, ...Object.values(POSTS), CARE_YEAR, ...Object.values(SOCIAL).flatMap((row) => Object.values(row))];
  const allowed = Object.fromEntries(CURRENCIES.map((currency) => [currency, new Set([...prices.flatMap((price) => [price[currency].regular, price[currency].launch]), CARE.payg.perChange[currency], CARE.monthly.price[currency], REVISIONS.extra[currency], 0])]));
  for (const question of ["How much is a landing page?", "berapa harga chatbot whatsapp?", "What are your prices?", "berapa harganya?", "how much is a care plan?", "Any discount?", "revisi berapa kali?", "harga video"]) {
    for (const known of [undefined, ...CURRENCIES]) {
      const { reply } = quickAnswer(question, [], undefined, { currency: known });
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
  assert.match(quickAnswer("How much is Foundation in rupiah?", [], undefined, { currency: "USD" }).reply, /IDR 999,999/);
  assert.match(quickAnswer("harga paket Foundation dalam dolar berapa?").reply, /US\$79/);
  assert.match(quickAnswer("What are your prices?", [], undefined, { currency: "IDR" }).reply, /IDR 999,999/);
  assert.match(quickAnswer("berapa harga paketnya?").reply, /Rp 999\.999/);
  assert.match(systemPrompt("", undefined, "IDR"), /quote only IDR/);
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
      assert.deepEqual(service.packages.map((pack) => pack.id), ["one", "monthly", "posts-1", "posts-5", "posts-10"]);
      assert.deepEqual(service.packages.map((pack) => pack.period), ["once", "month", "once", "once", "once"]);
      for (const pack of service.packages.slice(2)) assert.deepEqual(pack.price, POSTS[Number(pack.id.slice(6)) as 1 | 5 | 10], pack.id);
    } else if (service.billing === "plan") {
      // The three lengths shown as cards are stops of the slider, priced from the same list, one piece a day.
      assert.deepEqual(service.packages.map((pack) => pack.id), ["7", "30", "90"]);
      for (const pack of service.packages) assert.deepEqual(pack.price, SOCIAL[1][Number(pack.id) as 7 | 30 | 90], pack.id);
      assert.ok(service.packages.every((pack) => pack.period === "once"));
      assert.equal(service.packages.filter((pack) => pack.featured).length, 1, service.slug);
    } else {
      assert.deepEqual(service.packages.map((pack) => pack.id), ["payg", "monthly", "yearly"]);
      assert.equal(service.packages[0]!.price, undefined, "pay as you go has no price of its own");
      assert.equal(service.packages.filter((pack) => pack.featured).length, 1, service.slug);
    }
    for (const slug of service.work) assert.ok(slugs.has(slug), `${service.slug} → ${slug}`);
  }
  assert.equal(services.length, 7);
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
  // The complete knowledge is a reference: the chat route always sends the focused prompt measured below.
  assert.ok(systemPrompt().length < 25_500);
});

test("the founding date reads the same everywhere", () => {
  assert.equal(foundedDate("en"), "22 December 2026");
  assert.equal(foundedDate("id"), "22 Desember 2026");
  assert.ok(knowledgeText().includes("Officially founded on 22 December 2026"));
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

test("a demo opened from the site starts in the language of the page", () => {
  assert.equal(demoLink("https://kos.adfastones.com", "id"), "https://kos.adfastones.com/?lang=id");
  assert.equal(demoLink("https://kos.adfastones.com/", "en"), "https://kos.adfastones.com/?lang=en");
  assert.match(quickAnswer("Can I see some examples?").reply, /\.adfastones\.com\/\?lang=en\)/);
  assert.match(quickAnswer("boleh lihat contoh karyanya?").reply, /\.adfastones\.com\/\?lang=id\)/);
  assert.match(quickAnswer("gua punya laundry, enaknya ambil paket apa?").reply, /\.adfastones\.com\/\?lang=id\)/);
  // No answer links a demo without it.
  for (const question of ["Can I see some examples?", "boleh lihat contoh karyanya?", "I run a dental clinic, what do you suggest?"]) {
    assert.doesNotMatch(quickAnswer(question).reply, /\.adfastones\.com\/?\)/, question);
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

test("the assistant gets the vision when someone asks for it, and not otherwise", () => {
  assert.ok(knowledgeText(focusFor(["apa visi misi kalian?"])).includes(visionFor("en").vision));
  assert.ok(!knowledgeText(focusFor(["berapa harga website?"])).includes(visionFor("en").vision));
});

test("AI Content covers videos and feed posts, and a video price never passes for a post price", () => {
  for (const question of ["berapa harga foto produk?", "berapa harga AI Content?", "How much are photos for posts?", "bisa bikin foto buat postingan?"]) {
    const { reply, lang } = quickAnswer(question);
    assert.match(reply, /\*\*AI Content\*\*/, question);
    assert.match(reply, lang === "id" ? /Satu postingan AI.*Rp 149\.999.*5 postingan AI.*Rp 599\.999.*10 postingan AI.*Rp 999\.999.*bukan video.*carousel sampai 5 slide.*1 putaran revisi/s : /One AI post.*\$12.*5 AI posts.*\$49.*10 AI posts.*\$79.*not a video.*carousel of up to 5 slides.*1 revision round/s, question);
  }
  for (const question of ["apa saja layanan kalian?", "What services do you offer?", "berapa harganya?", "Video dapat berapa kali revisi?"]) assert.doesNotMatch(quickAnswer(question).reply, /promo videos?|video promosi/i, question);
});
