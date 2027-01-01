import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { areaGroups, areasText } from "../src/content/areas.ts";
import { bekasiPages, bekasiPath } from "../src/content/bekasi.ts";
import { localPages, localPath } from "../src/content/local.ts";
import { nichePages, nichePath } from "../src/content/niche.ts";

test("the service area page links every city and business page, in both languages", () => {
  const all = [...bekasiPages.map((page) => bekasiPath(page.slug)), ...localPages.map((page) => localPath(page.slug)), ...nichePages.map((page) => nichePath(page.slug))];
  for (const lang of ["en", "id"] as const) {
    const links = areaGroups(lang).flatMap((group) => group.links);
    assert.deepEqual(links.map((link) => link.path), all);
    for (const link of links) assert.ok(link.name && link.text, link.path);
    const words = areasText(lang);
    assert.ok(words.title.length <= 62, words.title);
    assert.ok(words.description.length <= 158, `${words.description.length}: ${words.description}`);
  }
});

test("the footer links the service area once and leaves the list to that page", () => {
  const footer = readFileSync(new URL("../src/components/Footer.tsx", import.meta.url), "utf8");
  assert.match(footer, /AREAS_ROOT/);
  assert.doesNotMatch(footer, /bekasiPages|localPages|nichePages/);
});
