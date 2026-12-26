import assert from "node:assert/strict";
import { test } from "node:test";
import { BRIEFS_PER_WINDOW, briefAllowed, briefFields, readBrief } from "../src/lib/brief.ts";
import { contactChannels, whatsappLink } from "../src/content/site.ts";

const good = { name: "Budi", business: "Kopi Senja", reach: "budi@example.com", services: ["Website"], pack: "Foundation", timeline: "Within a month", details: "Need a landing page for my cafe.", lang: "id" };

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

test("a package selection travels with the brief, cleaned, and is priced in the email", () => {
  const brief = readBrief({ ...good, selection: { bundle: "pillar", services: ["websites", "automation", "nonsense"], video: "monthly", care: "yearly" } })!;
  assert.deepEqual(brief.selection, { bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" });
  const fields = briefFields(brief, "ADFA STONES");
  assert.match(fields.Package!, /Pillar \+ Otomasi/);
  assert.match(fields.Estimate!, /Rp 5\.499\.998 sekali bayar · Rp 799\.999 per bulan · Rp 2\.499\.999 per tahun/);
  assert.match(fields.Selection!, /Paket: Pillar/);
  assert.equal(brief.currency, "IDR", "rupiah unless the browser says otherwise");
  const abroad = readBrief({ ...good, lang: "en", currency: "USD", selection: { bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" } })!;
  assert.match(briefFields(abroad, "ADFA STONES").Estimate!, /^\$398 one-time · \$59 per month · \$209 per year$/);
  assert.equal(readBrief({ ...good, currency: "EUR" })!.currency, "IDR");
  assert.equal(readBrief({ ...good, selection: "garbage" })!.selection, null);
  assert.equal(readBrief({ ...good, selection: { bundle: null, services: [], video: "none", care: "payg" } })!.selection, null);
  assert.equal(briefFields(readBrief(good)!, "ADFA STONES").Estimate, undefined);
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

test("WhatsApp comes first, then email", () => {
  const [whatsapp, email] = contactChannels("id");
  assert.equal(whatsapp?.kind, "whatsapp");
  assert.equal(whatsapp?.value, "+62 851-2162-1133");
  assert.match(whatsapp!.href, /^https:\/\/wa\.me\/6285121621133\?text=Halo%20ADFA%20STONES/);
  assert.equal(email?.href, "mailto:adfastones@gmail.com");
});

test("a brief sent through WhatsApp keeps its lines and symbols", () => {
  const brief = "Nama: Budi & Sari\nLayanan: Website + chatbot?";
  assert.equal(new URL(whatsappLink("id", brief)).searchParams.get("text"), brief);
});

test("briefs use Web3Forms when its key is set, FormSubmit otherwise", async () => {
  const { briefRequests } = await import("../src/lib/brief.ts");
  const brief = readBrief(good)!;
  const web3 = briefRequests(brief, "ADFA STONES", "adammucoffa@gmail.com", ["key-123"])[0]!;
  assert.equal(web3.url, "https://api.web3forms.com/submit");
  assert.equal(web3.body.access_key, "key-123");
  assert.equal(web3.body.replyto, "budi@example.com");
  assert.equal(web3.body._template, undefined);
  const fallback = briefRequests(brief, "ADFA STONES", "adammucoffa@gmail.com", []);
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0]!.url, "https://formsubmit.co/ajax/adammucoffa@gmail.com");
  assert.deepEqual(briefRequests(brief, "ADFA STONES", undefined, []), []);
});

test("a brief goes to every Web3Forms inbox, once each", async () => {
  const { briefRequests, web3formsKeys } = await import("../src/lib/brief.ts");
  assert.deepEqual(web3formsKeys(" key-a, key-b ,key-a,, ", []), ["key-a", "key-b"]);
  assert.deepEqual(web3formsKeys("key-a", ["key-x", "key-a"]), ["key-a", "key-x"]);
  assert.deepEqual(web3formsKeys(undefined, ["key-x"]), [], "no main key, no extra inboxes");
  const requests = briefRequests(readBrief(good)!, "ADFA STONES", "adammucoffa@gmail.com", web3formsKeys("key-a,key-b", ["key-c"]));
  assert.deepEqual(requests.map((request) => request.body.access_key), ["key-a", "key-b", "key-c"]);
  for (const request of requests) assert.equal(request.body.replyto, "budi@example.com");
});
