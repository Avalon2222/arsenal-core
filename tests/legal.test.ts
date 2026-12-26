import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { LEGAL_PAGES, LEGAL_VERSION, legalDoc } from "../src/content/legal/index.ts";
import type { LegalDoc } from "../src/content/legal/types.ts";
import { site } from "../src/content/site.ts";
import { briefsForUser, claimBriefs, conversationTurns } from "../src/lib/analytics/queries.ts";
import { recordBrief, recordChat } from "../src/lib/analytics/record.ts";
import type { Visitor } from "../src/lib/analytics/record.ts";
import { pruneOld, pruneSometimes, RETENTION } from "../src/lib/analytics/retention.ts";
import { createUser, deleteUser, findUserById, setConsent } from "../src/lib/auth/store.ts";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";

const langs = ["en", "id"] as const;
const docs = langs.flatMap((lang) => LEGAL_PAGES.map((page) => ({ lang, page, doc: legalDoc(page.key, lang) })));
const shape = (doc: LegalDoc) => doc.sections.map((section) => ({ id: section.id, gist: Boolean(section.gist), blocks: section.blocks.map((block) => (typeof block === "string" ? "clause" : "list" in block ? `list ${block.list.length}` : "terms" in block ? `terms ${block.terms.length}` : `cards ${block.cards.map((card) => card.rows.length).join(",")}`)) }));

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
});
after(() => resetDatabase());

test("each legal text has the same sections, clauses and lists in both languages", () => {
  for (const page of LEGAL_PAGES) {
    const [en, id] = [legalDoc(page.key, "en"), legalDoc(page.key, "id")];
    assert.deepEqual(shape(id), shape(en), page.key);
    assert.equal(id.summary.items.length, en.summary.items.length, page.key);
    const ids = en.sections.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length, `${page.key}: duplicate section`);
  }
});

test("links between the legal texts lead to a page and a section that exist", () => {
  const known = new Map(LEGAL_PAGES.map((page) => [page.path, legalDoc(page.key, "en").sections.map((section) => section.id)]));
  for (const { page, lang, doc } of docs) {
    for (const [, href] of JSON.stringify(doc).matchAll(/\]\(([^)]+)\)/g)) {
      if (href!.startsWith("https://")) continue;
      const [path, hash] = href!.split("#") as [string, string | undefined];
      if (path === "/account") continue;
      assert.ok(known.has(path), `${lang} ${page.key}: ${href}`);
      if (hash) assert.ok(known.get(path)!.includes(hash), `${lang} ${page.key}: ${href}`);
    }
  }
});

test("section numbers mentioned in the terms point at the right section", () => {
  const order = legalDoc("terms", "en").sections.map((section) => section.id);
  const at = (id: string) => order.indexOf(id) + 1;
  assert.deepEqual([at("use"), at("ideas"), at("contract"), at("promise")], [3, 7, 8, 18], "the ranges of Part A and Part B");
  assert.deepEqual([at("changes"), at("ownership"), at("cancel")], [11, 13, 16]);
});

test("the texts claim no registration, legal form or price that does not exist", () => {
  for (const { lang, page, doc } of docs) {
    const all = JSON.stringify(doc);
    const where = `${lang} ${page.key}`;
    assert.doesNotMatch(all, /®|registered trademark of|merek terdaftar kami|\bPT ADFA|\bCV ADFA/i, where);
    assert.doesNotMatch(all, /\bRp\s?\d|\bIDR\s?\d|\$\d/, where);
    assert.doesNotMatch(all, /—|github\.com/, where);
    for (const [address] of all.matchAll(/[\w.]+@[\w.]+\.\w+/g)) assert.equal(address, site.contact.email, where);
  }
});

test("the privacy policy has no disclaimer and names the periods the database keeps", () => {
  for (const lang of langs) {
    const all = JSON.stringify(legalDoc("privacy", lang));
    assert.doesNotMatch(all, /not (be )?liable|no liability|tidak bertanggung jawab|at your own risk|risiko Anda sendiri/i, `${lang}: Article 65 of PP 33/2026`);
    for (const value of [RETENTION.chatDays, RETENTION.statisticsDays, RETENTION.briefMonths]) assert.match(all, new RegExp(`\\b${value} (days|hari|months|bulan)`), `${lang}: ${value}`);
  }
});

test("every cookie and storage key of the site is in the privacy policy", () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : /\.tsx?$/.test(name) ? [join(dir, name)] : []));
  const policy = JSON.stringify(legalDoc("privacy", "en"));
  const keys = new Set(files("src").filter((file) => !file.includes("content/legal")).flatMap((file) => [...readFileSync(file, "utf8").matchAll(/"(adfa[._][a-zA-Z.]+)"/g)].map((match) => match[1]!)));
  assert.ok(keys.size >= 5);
  for (const key of keys) assert.ok(policy.includes(key), key);
});

const browser = (id: string): Visitor => ({ id, ip: "203.0.113.9", userAgent: "test", country: "ID", city: "Bandung", host: "adfastones.com" });
const brief = { name: "Sari", business: "Toko Sari", reach: "sari@example.com", services: [], pack: "", timeline: "", details: "Butuh website baru.", lang: "id" as const, selection: null, currency: "IDR" as const };

test("knowing someone's email address does not open their briefs", async () => {
  await recordBrief(browser("sari-phone"), "claim-1", brief, true, "/");
  const stranger = await createUser({ email: "sari@example.com", name: "Not Sari", password: "long-enough-pw", consent: LEGAL_VERSION });
  await claimBriefs(stranger!, "another-browser");
  await claimBriefs(stranger!, undefined);
  assert.equal((await briefsForUser(stranger!.id)).length, 0, "same address, other browser");
  await claimBriefs(stranger!, "sari-phone");
  assert.equal((await briefsForUser(stranger!.id)).length, 1, "same address, same browser, same day");
  await recordBrief(browser("sari-laptop"), "claim-2", { ...brief, reach: "0812" }, true, "/", { userId: stranger!.id, consent: LEGAL_VERSION });
  assert.equal((await briefsForUser(stranger!.id)).length, 2, "sent while signed in, with a phone number");
  await deleteUser(stranger!.id);
});

test("the accepted version is stored, and deleting an account removes its conversations", async () => {
  const user = await createUser({ email: "hapus@example.com", name: "Hapus Saya", password: "long-enough-pw", consent: LEGAL_VERSION });
  assert.equal(user!.consentVersion, LEGAL_VERSION);
  const old = await createUser({ email: "lama@example.com", name: "Akun Lama", password: "long-enough-pw" });
  assert.equal(old!.consentVersion, null);
  await setConsent(old!.id, LEGAL_VERSION);
  assert.equal((await findUserById(old!.id))!.consentVersion, LEGAL_VERSION);

  await recordChat(null, { conversation: "chat-hapus", lang: "id", question: "Halo", reply: "Halo Hapus", mode: "quick", ms: 1, userId: user!.id });
  await recordChat(null, { conversation: "chat-lain", lang: "id", question: "Halo", reply: "Halo", mode: "quick", ms: 1 });
  await recordBrief(null, "brief-hapus", brief, true, "/", { userId: user!.id });
  await deleteUser(user!.id);
  assert.equal(await findUserById(user!.id), null);
  assert.equal((await conversationTurns("chat-hapus")).length, 0);
  assert.equal((await conversationTurns("chat-lain")).length, 1);
  assert.equal((await sql(`select user_id from briefs where client_id = 'brief-hapus'`))[0]!.user_id, null, "the brief stays without the account");
});

test("old data leaves on schedule, project records stay", async () => {
  await sql(`insert into chat_messages (conversation, question, at) values ('old-chat', 'x', now() - interval '91 days'), ('new-chat', 'x', now() - interval '89 days')`);
  await sql(`insert into pageviews (visitor, path, at) values ('old-view', '/', now() - interval '401 days'), ('new-view', '/', now() - interval '399 days')`);
  await sql(`insert into briefs (client_id, name, reach, details, status, updated_at) values ('old-new', 'a', 'b', 'c', 'new', now() - interval '25 months'), ('old-won', 'a', 'b', 'c', 'won', now() - interval '25 months'), ('young', 'a', 'b', 'c', 'lost', now() - interval '23 months')`);
  await pruneOld();
  const left = async (text: string) => (await sql(text)).map((row) => String(Object.values(row)[0]));
  assert.deepEqual(await left(`select conversation from chat_messages where conversation in ('old-chat', 'new-chat')`), ["new-chat"]);
  assert.deepEqual(await left(`select visitor from pageviews where visitor in ('old-view', 'new-view')`), ["new-view"]);
  assert.deepEqual(await left(`select client_id from briefs where client_id in ('old-new', 'old-won', 'young') order by 1`), ["old-won", "young"]);
});

test("the clean-up runs once per period, whichever visit triggers it", async () => {
  const start = Date.now() + 10 * 24 * 60 * 60 * 1000;
  const hour = 60 * 60 * 1000;
  assert.equal(await pruneSometimes(start), true);
  assert.equal(await pruneSometimes(start + 1000), false, "just done");
  assert.equal(await pruneSometimes(start + 2 * hour), false, "another instance did it two hours ago");
  assert.equal(await pruneSometimes(start + 7 * hour), true);
});
