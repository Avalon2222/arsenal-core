import assert from "node:assert/strict";
import { test } from "node:test";
import { getLocalPage, localFrom, localPages, localText } from "../src/content/local.ts";
import { currencyOf } from "../src/content/pricing.ts";
import { getService } from "../src/content/services.ts";
import { conceptWork } from "../src/content/work.ts";

const langs = ["en", "id"] as const;

/** The outline of a text: its keys and list lengths, without the words. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  return typeof value;
}

test("every local page exists in both languages, with real projects and services", () => {
  for (const page of localPages) {
    assert.equal(getLocalPage(page.slug), page);
    assert.deepEqual(shape(localText("id", page.slug)), shape(localText("en", page.slug)), page.slug);
    for (const slug of page.work) assert.ok(conceptWork.some((item) => item.slug === slug), slug);
    if (page.service) assert.ok(getService(page.service), page.service);
  }
});

test("titles and descriptions fit a search result and are never shared by two pages", () => {
  for (const lang of langs) {
    const titles = new Set<string>();
    for (const page of localPages) {
      const words = localText(lang, page.slug);
      const from = localFrom(page, lang, currencyOf(lang));
      const title = words.title.replace("{from}", from);
      const description = words.description.replace("{from}", from);
      assert.ok(title.length <= 62, `${title.length}: ${title}`);
      assert.ok(description.length <= 158, `${description.length}: ${description}`);
      assert.ok(!titles.has(title), title);
      titles.add(title);
    }
  }
});

test("no two local pages repeat a paragraph: near copies per town are doorway pages", () => {
  for (const lang of langs) {
    const seen = new Map<string, string>();
    for (const page of localPages) {
      const words = localText(lang, page.slug);
      const paragraphs = [words.intro, ...words.uses.items.map((item) => item.text), ...words.guide.items, ...words.faqs.map((faq) => faq.a)];
      for (const paragraph of paragraphs) {
        assert.ok(!seen.has(paragraph), `${page.slug} repeats ${seen.get(paragraph)}: ${paragraph}`);
        seen.set(paragraph, page.slug);
      }
    }
  }
});

test("local pages promise no ranking, name no clients and give no street address", () => {
  for (const lang of langs) {
    const text = JSON.stringify(localPages.map((page) => localText(lang, page.slug)));
    assert.doesNotMatch(text, /\bJl\.|\bJalan [A-Z]|klien kami di|our clients in|dijamin (nomor|halaman) (satu|1)|guaranteed first/i);
    assert.doesNotMatch(text, /\b(gw|lu|bikin|cuma|gampang|banget|nggak)\b/i);
  }
});
