import assert from "node:assert/strict";
import { test } from "node:test";
import { BRIEFS_PER_WINDOW, briefAllowed, briefFields, readBrief, readReach, whatsappNumber } from "../src/lib/brief.ts";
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

test("a brief needs a contact that can be answered", () => {
  for (const reach of ["abc", "budi", "budi@", "budi@example", "12345", "0812", "nanti saya kabari", "budi@example.com atau abc"]) {
    assert.equal(readReach(reach), null, reach);
    assert.equal(readBrief({ ...good, reach }), null, reach);
  }
  assert.deepEqual(readReach(" Budi@Example.com "), { email: "Budi@Example.com", phone: "" });
  assert.deepEqual(readReach("0812-3456-7890"), { email: "", phone: "0812-3456-7890" });
  assert.deepEqual(readReach("+62 812 3456 7890"), { email: "", phone: "+62 812 3456 7890" });
  assert.deepEqual(readReach("budi@example.com / 0812 3456 7890"), { email: "budi@example.com", phone: "0812 3456 7890" });
  assert.deepEqual(readReach("0812 3456 7890 atau budi@example.com"), { email: "budi@example.com", phone: "0812 3456 7890" });
  assert.equal(whatsappNumber("0812-3456-7890"), "6281234567890");
  assert.equal(whatsappNumber("+62 812 3456 7890"), "6281234567890");
  assert.equal(whatsappNumber("budi@example.com"), "");
  assert.ok(readBrief({ ...good, reach: "0812 3456 7890" }));
});

test("long fields are capped", () => {
  const brief = readBrief({ ...good, details: "x".repeat(10_000), services: Array(20).fill("Website") });
  assert.ok(brief);
  assert.equal(brief.details.length, 4000);
  assert.equal(brief.services.length, 8);
});

test("a package selection travels with the brief, cleaned, and is priced in the email", () => {
  const brief = readBrief({ ...good, selection: { bundle: "pillar", services: ["websites", "automation", "nonsense"], video: "monthly", care: "yearly" } })!;
  // Pillar plus automation is exactly Keystone, which costs less, so that is what the brief carries.
  assert.deepEqual(brief.selection, { bundle: "keystone", services: [], video: "monthly", care: "yearly", social: null, posts: null });
  const fields = briefFields(brief, "ADFA STONES");
  assert.match(fields.Package!, /Keystone/);
  assert.match(fields.Estimate!, /Rp 4\.999\.999 sekali bayar · Rp 799\.999 per bulan · Rp 2\.499\.999 per tahun/);
  assert.match(fields.Selection!, /Paket: Keystone/);
  assert.equal(brief.currency, "IDR", "rupiah unless the browser says otherwise");
  const abroad = readBrief({ ...good, lang: "en", currency: "USD", selection: { bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" } })!;
  assert.match(briefFields(abroad, "ADFA STONES").Estimate!, /^\$349 one-time · \$59 per month · \$209 per year$/);
  assert.equal(readBrief({ ...good, currency: "EUR" })!.currency, "IDR");
  assert.equal(readBrief({ ...good, selection: "garbage" })!.selection, null);
  assert.equal(readBrief({ ...good, selection: { bundle: null, services: [], video: "none", care: "payg" } })!.selection, null);
  assert.equal(briefFields(readBrief(good)!, "ADFA STONES").Estimate, undefined);
});

test("reply-to is set only for an email address", () => {
  assert.equal(briefFields(readBrief(good)!, "ADFA STONES")._replyto, "budi@example.com");
  const byPhone = briefFields(readBrief({ ...good, reach: "0812 3456 7890" })!, "ADFA STONES");
  assert.equal(byPhone._replyto, undefined);
  assert.equal(byPhone.WhatsApp, "https://wa.me/6281234567890");
  assert.equal(briefFields(readBrief({ ...good, reach: "0812 3456 7890, budi@example.com" })!, "ADFA STONES")._replyto, "budi@example.com");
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

test("briefs go out through Web3Forms, and nowhere when no key is set", async () => {
  const { briefRequests } = await import("../src/lib/brief.ts");
  const brief = readBrief(good)!;
  const web3 = briefRequests(brief, "ADFA STONES", ["key-123"])[0]!;
  assert.equal(web3.url, "https://api.web3forms.com/submit");
  assert.equal(web3.body.access_key, "key-123");
  assert.equal(web3.body.replyto, "budi@example.com");
  assert.equal(web3.body._template, undefined);
  assert.equal(web3.body._captcha, undefined);
  // Without a key the browser sends nothing; the copy in the studio's own database is what remains.
  assert.deepEqual(briefRequests(brief, "ADFA STONES", []), []);
});

test("a brief goes to every Web3Forms inbox, once each", async () => {
  const { briefRequests, web3formsKeys } = await import("../src/lib/brief.ts");
  assert.deepEqual(web3formsKeys(" key-a, key-b ,key-a,, ", []), ["key-a", "key-b"]);
  assert.deepEqual(web3formsKeys("key-a", ["key-x", "key-a"]), ["key-a", "key-x"]);
  assert.deepEqual(web3formsKeys(undefined, ["key-x"]), [], "no main key, no extra inboxes");
  const requests = briefRequests(readBrief(good)!, "ADFA STONES", web3formsKeys("key-a,key-b", ["key-c"]));
  assert.deepEqual(requests.map((request) => request.body.access_key), ["key-a", "key-b", "key-c"]);
  for (const request of requests) assert.equal(request.body.replyto, "budi@example.com");
});
