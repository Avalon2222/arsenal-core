import assert from "node:assert/strict";
import { test } from "node:test";
import { BRIEFS_PER_WINDOW, briefAllowed, briefFields, readBrief } from "../src/lib/brief.ts";
import { contactChannels } from "../src/content/site.ts";

const good = { name: "Budi", business: "Kopi Senja", reach: "budi@example.com", services: ["Website"], pack: "Starter", timeline: "Within a month", details: "Need a landing page for my cafe.", lang: "id" };

test("a complete brief is accepted and trimmed", () => {
  const brief = readBrief({ ...good, name: "  Budi  " });
  assert.ok(brief);
  assert.equal(brief.name, "Budi");
  assert.equal(brief.lang, "id");
});

test("incomplete briefs and bots are refused", () => {
  assert.equal(readBrief({ ...good, name: "" }), null);
  assert.equal(readBrief({ ...good, reach: " " }), null);
  assert.equal(readBrief({ ...good, details: "hi" }), null);
  assert.equal(readBrief({ ...good, website: "http://spam.example" }), null);
  assert.equal(readBrief("nope"), null);
});

test("long fields are capped", () => {
  const brief = readBrief({ ...good, details: "x".repeat(10_000), services: Array(20).fill("Website") });
  assert.ok(brief);
  assert.equal(brief.details.length, 4000);
  assert.equal(brief.services.length, 8);
});

test("reply-to is set only for an email address", () => {
  assert.equal(briefFields(readBrief(good)!, "ADFA STONES")._replyto, "budi@example.com");
  assert.equal(briefFields(readBrief({ ...good, reach: "0812 3456 7890" })!, "ADFA STONES")._replyto, undefined);
  assert.match(briefFields(readBrief(good)!, "ADFA STONES")._subject!, /ADFA STONES: new project brief from Budi/);
});

test("a visitor can send only a few briefs per window", () => {
  const now = 1_000_000;
  for (let i = 0; i < BRIEFS_PER_WINDOW; i++) assert.equal(briefAllowed("visitor", now + i), true);
  assert.equal(briefAllowed("visitor", now + 10), false);
  assert.equal(briefAllowed("visitor", now + 11 * 60 * 1000), true);
});

test("email is offered as a contact channel", () => {
  const channels = contactChannels("en");
  assert.equal(channels[0]?.kind, "email");
  assert.equal(channels[0]?.href, "mailto:adammucoffa@gmail.com");
});

test("briefs go to FormSubmit for the configured email", async () => {
  const { briefEndpoint } = await import("../src/lib/brief.ts");
  assert.equal(briefEndpoint("adammucoffa@gmail.com"), "https://formsubmit.co/ajax/adammucoffa@gmail.com");
  assert.equal(briefEndpoint(undefined), null);
});
