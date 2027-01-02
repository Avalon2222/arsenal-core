import assert from "node:assert/strict";
import { test } from "node:test";
import { hasPrice, parsePicks, searchPrompt } from "../src/lib/search/ai.ts";
import { catalogText, HOME_FAQ_COUNT, QUICK_PICKS, searchIndex } from "../src/lib/search/index.ts";
import { editDistance, rank, wantsAi } from "../src/lib/search/match.ts";
import { generalFaqs } from "../src/content/faq.ts";
import { getGroup } from "../src/content/intake.ts";
import { pricingFor } from "../src/content/pricing.ts";
import { services, servicesFor } from "../src/content/services.ts";
import { founders } from "../src/content/team.ts";
import { conceptWork } from "../src/content/work.ts";

const langs = ["en", "id"] as const;

test("the index covers every project, service, founder and home question in both languages", () => {
  for (const lang of langs) {
    const ids = searchIndex(lang).map((entry) => entry.id);
    assert.equal(new Set(ids).size, ids.length, `${lang}: duplicate ids`);
    for (const item of conceptWork) assert.ok(ids.includes(`project:${item.slug}`), `${lang}: ${item.slug}`);
    for (const service of services) assert.ok(ids.includes(`service:${service.slug}`), `${lang}: ${service.slug}`);
    for (const founder of founders) assert.ok(ids.includes(`person:${founder.id}`), `${lang}: ${founder.id}`);
    for (let index = 1; index <= Math.min(HOME_FAQ_COUNT, generalFaqs.length); index += 1) assert.ok(ids.includes(`faq:general:${index}`));
    for (const id of QUICK_PICKS) assert.ok(ids.includes(id), `${lang}: quick pick ${id}`);
  }
  assert.deepEqual(
    searchIndex("id").map((entry) => entry.id),
    searchIndex("en").map((entry) => entry.id),
  );
});

test("every entry leads somewhere on the site, and projects link their demo", () => {
  for (const lang of langs) {
    for (const entry of searchIndex(lang)) {
      assert.ok(entry.title && entry.subtitle, entry.id);
      if (entry.external) assert.match(entry.href, /^(https:|mailto:)/, entry.id);
      else assert.match(entry.href, /^\/[a-z0-9/-]*(#[a-z0-9-]+)?$/, `${entry.id}: ${entry.href}`);
      // A demo opened from the search starts in the language of the page.
      if (entry.group === "project") assert.match(entry.live || "", new RegExp(`^https://[a-z0-9-]+\\.adfastones\\.com/\\?lang=${lang}$`), entry.id);
      assert.ok(!entry.href.includes("github.com"), entry.id);
    }
  }
});

const expectFirst: [string, "en" | "id", string][] = [
  ["kosan", "id", "project:adfa-kos"],
  ["boarding house", "en", "project:adfa-kos"],
  ["umroh", "id", "project:kafilah-zamrud"],
  ["harga", "id", "page:comparePackages"],
  ["price", "en", "page:comparePackages"],
  ["susun paket", "id", "page:build"],
  ["pillar", "en", "bundle:pillar"],
  ["video reels", "id", "service:promo-videos"],
  ["ai content", "id", "service:promo-videos"],
  ["AI Content", "en", "service:promo-videos"],
  ["ai promo videos", "en", "service:promo-videos"],
  ["foto produk", "id", "service:promo-videos"],
  ["konten harian", "id", "service:social-media"],
  ["wa bot", "en", "service:ai-chatbots"],
  ["dashbord", "en", "service:data-dashboards"],
  ["data analytics", "id", "service:data-dashboards"],
  ["data analytics & dashboard", "en", "service:data-dashboards"],
  ["workflow optimization", "id", "service:automation"],
  ["otomasi workflow", "id", "service:automation"],
  ["workflow automation", "en", "service:automation"],
  ["alfarez", "en", "person:alfarez"],
  ["notaris", "id", "project:notaris-wiradipta"],
  ["showroom mobil", "id", "project:arka-motor-gallery"],
  ["web buat wedding", "id", "project:sekar-janji"],
  ["syarat domain co.id", "id", "article:syarat-domain-id-co-id-sch-id"],
  ["bukti transfer palsu", "id", "project:tilik-transfer"],
  ["absensi karyawan", "id", "project:tepat-shift"],
  ["cara bayar", "id", "faq:general:1"],
  ["maintenance", "en", "service:care-plans"],
  ["privacy", "en", "page:privacy"],
  ["syarat dan ketentuan", "id", "page:terms"],
  ["refund", "en", "page:terms"],
  ["hak cipta", "id", "page:ip"],
  ["sejarah", "id", "profile:history"],
  ["instagram", "en", "action:instagram"],
  ["kontak", "id", "page:contact"],
  ["website developer bekasi", "id", "bekasi:bekasi"],
  ["bekasi", "en", "bekasi:bekasi"],
  ["cikarang", "id", "bekasi:cikarang-karawang"],
  ["depok", "id", "bekasi:jakarta-depok-bogor"],
  ["web developer cirebon", "id", "local:cirebon"],
  ["cirebon", "en", "local:cirebon"],
  ["sekolah", "id", "niche:sekolah"],
  ["biaya pembuatan website", "id", "niche:biaya"],
  ["nomor wa", "id", "action:whatsapp"],
  ["phone number", "en", "action:whatsapp"],
];

for (const [query, lang, id] of expectFirst) {
  test(`"${query}" (${lang}) finds ${id} first`, () => {
    const results = rank(searchIndex(lang), query);
    assert.equal(results[0]?.entry.id, id, results.map((match) => `${match.entry.id}(${match.score})`).join(", "));
  });
}

test("nonsense finds nothing and hands over to the AI; a clear hit does not", () => {
  const index = searchIndex("en");
  assert.deepEqual(rank(index, "xqzvv"), []);
  assert.equal(wantsAi("xqzvv", rank(index, "xqzvv")), true);
  assert.equal(wantsAi("chatbot", rank(index, "chatbot")), false);
  assert.equal(wantsAi("ab", rank(index, "ab")), false);
  assert.equal(wantsAi("something for my wedding business", rank(index, "something for my wedding business")), true);
});

test("edit distance counts typos and swapped letters", () => {
  assert.equal(editDistance("dashbord", "dashboard", 2), 1);
  assert.equal(editDistance("umroh", "umrah", 1), 1);
  assert.equal(editDistance("chatbto", "chatbot", 1), 1);
  assert.equal(editDistance("kopi", "kos", 1), 2);
});

test("the AI prompt stays small, lists every catalogue entry once and quotes no price", () => {
  for (const lang of langs) {
    const prompt = searchPrompt(lang);
    assert.ok(prompt.length < 9000, `${lang}: ${prompt.length}`);
    assert.ok(!hasPrice(catalogText(lang)), lang);
    assert.ok(!catalogText(lang).includes("github.com"));
    const lines = catalogText(lang).split("\n");
    assert.equal(new Set(lines.map((entry) => entry.split(" | ")[0])).size, lines.length);
    for (const item of conceptWork) assert.ok(catalogText(lang).includes(`project:${item.slug} |`), item.slug);
  }
});

test("the model's reply is read strictly", () => {
  const good = parsePicks('{"picks":[{"id":"project:adfa-kos","why":"boarding house site"},{"id":"nope","why":"x"},{"id":"project:adfa-kos","why":"again"}],"answer":"Try ADFA Kos."}', "en");
  assert.deepEqual(good, { picks: [{ id: "project:adfa-kos", why: "boarding house site" }], answer: "Try ADFA Kos." });
  const wrapped = parsePicks('Sure! {"picks":["service:websites"],"answer":""} hope this helps', "en");
  assert.deepEqual(wrapped?.picks, [{ id: "service:websites", why: "" }]);
  assert.equal(parsePicks("no json here", "en"), null);
  assert.equal(parsePicks('{"picks":"x","answer":"Starts at Rp 2 juta"}', "id")?.answer, "");
  assert.equal(parsePicks('{"picks":[],"answer":"' + "a".repeat(400) + '"}', "en")?.answer.length, 200);
});

test("price detection", () => {
  assert.ok(hasPrice("Rp 1.500.000"));
  assert.ok(hasPrice("mulai 2 juta"));
  assert.ok(hasPrice("$300"));
  assert.ok(!hasPrice("Prices are agreed after a short chat."));
  assert.ok(!hasPrice("Growth package, 5 pages"));
});

test("the two renamed services carry one name everywhere, in both languages", () => {
  const names = { "data-dashboards": "Data analytics & dashboard", automation: "Workflow optimization" } as const;
  for (const lang of langs) {
    for (const [slug, name] of Object.entries(names) as [keyof typeof names, string][]) {
      const service = servicesFor(lang).find((item) => item.slug === slug)!;
      assert.equal(service.name, name);
      assert.equal(service.shortName, name);
      assert.equal(pricingFor(lang).single[slug], name);
      assert.equal(getGroup(slug)?.title[lang], name);
    }
    const catalogue = JSON.stringify(searchIndex(lang).map((entry) => [entry.title, entry.subtitle, entry.brief]));
    assert.doesNotMatch(catalogue, /Dashboard data\b|Data dashboards?\b|Workflow automation|Otomasi workflow/);
  }
});
