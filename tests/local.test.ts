import assert from "node:assert/strict";
import { test } from "node:test";
import { bekasiPages, bekasiPath, bekasiText, getBekasiPage } from "../src/content/bekasi.ts";
import { getLocalPage, localFrom, localPages, localPath, localText } from "../src/content/local.ts";
import type { LocalText } from "../src/content/local.ts";
import { getNichePage, nicheFrom, nichePages, nichePath, nicheText } from "../src/content/niche.ts";
import { currencyOf } from "../src/content/pricing.ts";
import { getService } from "../src/content/services.ts";
import { conceptWork } from "../src/content/work.ts";

type Lang = "en" | "id";
const langs = ["en", "id"] as const;

/** Every landing page of the three families: Bekasi, Cirebon and per kind of business. */
const landings = [
  ...bekasiPages.map((page) => ({ path: bekasiPath(page.slug), work: page.work, service: page.service, text: (lang: Lang) => bekasiText(lang, page.slug), from: (lang: Lang) => localFrom(page, lang, currencyOf(lang)) })),
  ...localPages.map((page) => ({ path: localPath(page.slug), work: page.work, service: page.service, text: (lang: Lang) => localText(lang, page.slug), from: (lang: Lang) => localFrom(page, lang, currencyOf(lang)) })),
  ...nichePages.map((page) => ({ path: nichePath(page.slug), work: page.work, service: page.service, text: (lang: Lang) => nicheText(lang, page.slug), from: (lang: Lang) => nicheFrom(lang, currencyOf(lang)) })),
];

/** The outline of a text: its keys and list lengths, without the words. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  return typeof value;
}

const paragraphsOf = (words: LocalText) => [words.intro, words.card, ...words.uses.items.map((item) => item.text), ...words.guide.items, ...words.faqs.map((faq) => faq.a)];

test("every landing page exists in both languages, with real projects and services", () => {
  for (const page of bekasiPages) assert.equal(getBekasiPage(page.slug), page);
  for (const page of localPages) assert.equal(getLocalPage(page.slug), page);
  for (const page of nichePages) assert.equal(getNichePage(page.slug), page);
  for (const page of landings) {
    assert.deepEqual(shape(page.text("id")), shape(page.text("en")), page.path);
    for (const slug of page.work) assert.ok(conceptWork.some((item) => item.slug === slug), slug);
    if (page.service) assert.ok(getService(page.service), page.service);
    for (const lang of langs) assert.equal(Boolean(page.text(lang).workTitle), page.work.length > 0, page.path);
  }
});

test("titles and descriptions fit a search result and are never shared by two pages", () => {
  for (const lang of langs) {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const page of landings) {
      const words = page.text(lang);
      const title = words.title.replace("{from}", page.from(lang));
      const description = words.description.replace("{from}", page.from(lang));
      assert.ok(title.length <= 62, `${title.length}: ${title}`);
      assert.ok(description.length <= 158, `${description.length}: ${description}`);
      assert.ok(!titles.has(title), title);
      assert.ok(!descriptions.has(description), description);
      titles.add(title);
      descriptions.add(description);
    }
  }
});

test("no two landing pages repeat a paragraph: near copies are doorway pages", () => {
  for (const lang of langs) {
    const seen = new Map<string, string>();
    for (const page of landings) {
      for (const paragraph of paragraphsOf(page.text(lang))) {
        assert.ok(!seen.has(paragraph), `${page.path} repeats ${seen.get(paragraph)}: ${paragraph}`);
        seen.set(paragraph, page.path);
      }
    }
  }
});

test("landing pages promise no ranking, name no clients and give no street address", () => {
  for (const lang of langs) {
    const text = JSON.stringify(landings.map((page) => page.text(lang)));
    assert.doesNotMatch(text, /\bJl\.|klien kami di|our clients in|dijamin (nomor|halaman) (satu|1)|guaranteed first/i);
    assert.doesNotMatch(text, /\bJalan [A-Z]/);
    assert.doesNotMatch(text, /\b(gw|lu|bikin|cuma|gampang|banget|nggak)\b/i);
  }
});
