import assert from "node:assert/strict";
import { test } from "node:test";
import { citedKeys, PROFILE_SECTIONS, profileFor, profileRefs } from "../src/content/profile.ts";
import { services } from "../src/content/services.ts";
import { founders } from "../src/content/team.ts";
import { visionFor } from "../src/content/vision.ts";
import { mainWorkFor } from "../src/content/work.ts";

const langs = ["en", "id"] as const;

/** The outline of a text: its keys and list lengths, without the words. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  return typeof value;
}

test("the studio profile has the same outline in both languages", () => {
  assert.deepEqual(shape(profileFor("id")), shape(profileFor("en")));
  for (const lang of langs) assert.deepEqual(Object.keys(profileFor(lang).sections), PROFILE_SECTIONS);
});

test("every note in the profile points at a listed source, and every source is used", () => {
  for (const lang of langs) {
    const keys = profileRefs(lang).map((ref) => ref.key);
    assert.equal(new Set(keys).size, keys.length);
    const used = new Set([...citedKeys(lang), ...services.map((service) => `service-${service.slug}`)]);
    for (const key of used) assert.ok(keys.includes(key), `${lang}: ${key}`);
    for (const key of keys) assert.ok(used.has(key), `${lang}: ${key} is never cited`);
  }
});

test("the profile covers every service and founder, and names the main project", () => {
  for (const lang of langs) {
    const profile = profileFor(lang);
    for (const service of services) assert.ok(profile.services.covers[service.slug], service.slug);
    for (const founder of founders) assert.ok(profile.founders.bios[founder.id], founder.id);
    assert.ok(JSON.stringify(profile).includes(mainWorkFor(lang)!.title));
  }
});

test("the profile states no prices, links no source code and does not pose as another site", () => {
  for (const lang of langs) {
    const text = JSON.stringify([profileFor(lang), profileRefs(lang)]);
    assert.doesNotMatch(text, /\bRp\b|\bIDR ?\d|\$\d/);
    assert.doesNotMatch(text, /github\.com/);
    assert.doesNotMatch(text, /wikipedia/i);
  }
});

test("the vision covers every size of business and reads the same in both languages", () => {
  assert.deepEqual(shape(visionFor("id")), shape(visionFor("en")));
  assert.match(visionFor("id").vision, /semua jenis bisnis.*bisnis kecil sampai bisnis besar/);
  assert.match(visionFor("en").vision, /every type of business.*smallest shop to the largest company/);
});
