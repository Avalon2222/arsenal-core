import assert from "node:assert/strict";
import { test } from "node:test";
import { brandPath, brands } from "../src/content/brands.ts";

const langs = ["en", "id"] as const;

test("each brand page fits a search result and answers the same questions in both languages", () => {
  const titles = new Set<string>();
  for (const brand of brands) {
    assert.equal(brand.id.faqs.length, brand.en.faqs.length);
    assert.equal(brand.id.about.length, brand.en.about.length);
    for (const lang of langs) {
      const words = brand[lang];
      assert.ok(words.title.startsWith(brand.name) && words.title.length <= 62, words.title);
      assert.ok(words.description.startsWith(brand.name) && words.description.length <= 158, `${words.description.length}: ${words.description}`);
      assert.ok(!titles.has(words.title), words.title);
      titles.add(words.title);
    }
  }
});

test("each brand links its own accounts, by the name in its address", () => {
  for (const brand of brands) {
    const handle = brandPath(brand.slug).replace(/[/-]/g, "");
    assert.deepEqual(brand.accounts.map((account) => account.href), [`https://www.instagram.com/${handle}/`, `https://x.com/${handle}`]);
  }
});

test("a brand with its own website names it in both languages", () => {
  for (const brand of brands.filter((item) => item.site)) {
    for (const lang of langs) {
      const url = new URL(brand.site![lang]);
      assert.equal(url.protocol, "https:");
      assert.ok(JSON.stringify(brand[lang]).includes(url.host), `${brand.slug} ${lang}`);
    }
  }
});

test("the parent brand says plainly that it takes no outside money", () => {
  const parent = brands.find((brand) => brand.slug === "adfa-main-capital")!;
  assert.match(JSON.stringify(parent.en), /do not raise or manage outside funds/);
  assert.match(JSON.stringify(parent.id), /tidak menghimpun atau mengelola dana/);
});
