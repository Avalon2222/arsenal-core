import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { BRIEF_STATUSES, daysLeftInMonth, daysUntil, dealsThisMonth, isDay, jakartaDay, pipelineOf, STAGES, tasksFor, unpaidSum, worthOf, worthSum } from "../src/lib/analytics/board.ts";
import { briefLog, createClient, monthTarget, setMonthTarget } from "../src/lib/analytics/clients.ts";
import { toCsv } from "../src/lib/analytics/csv.ts";
import { chatStats, idleVisits, listVisits, news, regions, searchStudio, topicOf, topTopics, trailOf } from "../src/lib/analytics/people.ts";
import { funnel, getBrief, hasBefore, listBriefs, series, totals, updateBrief } from "../src/lib/analytics/queries.ts";
import { rangeFor } from "../src/lib/analytics/range.ts";
import { recordBrief, recordChat, recordEvent, recordLeave, recordView } from "../src/lib/analytics/record.ts";
import { replyDraft } from "../src/lib/analytics/reply.ts";
import type { Visitor } from "../src/lib/analytics/record.ts";
import { createSession, createUser, endSession, listSessions, userForToken } from "../src/lib/auth/store.ts";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";

const person = (id: string, country = "ID", city = "Cirebon"): Visitor => ({ id, ip: "1.2.3.4", userAgent: "Mozilla/5.0 (iPhone) Safari", country, city, host: "adfastones.com" });
const wish = { name: "Budi", business: "Kopi", reach: "budi@example.com", services: ["Website"], pack: "Pillar", timeline: "Soon", details: "A landing page please", lang: "id" as const, currency: "IDR" as const, selection: null };
let admin = 0;

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
  admin = (await createUser({ email: "adam@example.com", name: "Adam", password: "quartz-ember-4821", role: "admin" }))!.id;
});
after(() => resetDatabase());

test("visitors who did nothing can be left out, and nobody else is", async () => {
  await recordView(person("crawler", "US", "Ashburn"), "a-1", { path: "/", lang: "en" });
  await recordLeave(person("crawler"), "a-1", 2, 5);
  await recordView(person("reader"), "b-1", { path: "/", lang: "id" });
  await recordLeave(person("reader"), "b-1", 30, 70);
  await recordView(person("browser"), "c-1", { path: "/", lang: "id" });
  await recordView(person("browser"), "c-2", { path: "/work", lang: "id" });
  await recordView(person("clicker", "SG", "Singapore"), "d-1", { path: "/", lang: "en", utmSource: "ig", utmCampaign: "launch" });
  await recordEvent(person("clicker"), "demo_click", "/", "kos");
  const [all, real] = [rangeFor("7d"), rangeFor("7d", new Date(), true)];
  assert.equal((await totals(all)).now.visits, 4);
  assert.equal((await totals(real)).now.visits, 3);
  assert.equal(await idleVisits(all), 1);
  assert.equal((await series(real)).at(-1)!.visits, 3);
  assert.equal((await funnel(real)).visits, 3);
  const visits = await listVisits(real);
  assert.deepEqual(visits.map((visit) => visit.code).sort(), ["browser", "clicker", "reader"]);
  const clicker = visits.find((visit) => visit.code === "clicker")!;
  assert.equal(clicker.demos, 1);
  assert.equal(clicker.source, "Instagram");
  assert.equal(clicker.online, true);
  assert.deepEqual((await trailOf("clicker")).map((step) => step.kind), ["view", "demo_click"]);
  const places = await regions(all);
  assert.equal(places[0]!.country, "ID");
  assert.equal(places.find((place) => place.country === "US")!.visits, 1);
  assert.equal((await regions(real)).some((place) => place.country === "US"), false);
});

test("a client moves through the board, and every change is in the history", async () => {
  const id = await recordBrief(person("reader"), "9f3a7c21b0", wish, true, "/");
  const steps = await funnel(rangeFor("7d"));
  assert.ok(steps.contact >= steps.built && steps.built >= steps.sent && steps.sent === 1, "a sent brief counts as written too");
  const answered = await updateBrief(id, { status: "contacted", ownerId: admin, value: 3_500_000, followAt: "2027-01-05" }, admin);
  assert.equal(answered!.followAt, "2027-01-05");
  assert.ok(answered!.answeredAt);
  assert.equal(answered!.wonAt, null);
  const won = await updateBrief(id, { status: "won", paid: 1_000_000, followAt: "" }, admin);
  assert.ok(won!.wonAt);
  assert.equal(won!.followAt, "");
  assert.deepEqual(unpaidSum([won!]), [{ currency: "IDR", total: 2_500_000 }]);
  await updateBrief(id, { status: "won", notes: "secret" }, admin); // the status is unchanged, the note is new
  const log = await briefLog();
  assert.deepEqual(log.map((entry) => entry.kind).sort(), ["follow", "follow", "notes", "owner", "paid", "status", "status", "value"]);
  assert.equal(log[0]!.who, "Adam");
  assert.doesNotMatch(JSON.stringify(log), /secret/);
  const back = await updateBrief(id, { status: "quoted" }, admin);
  assert.equal(back!.wonAt, null, "a deal that is taken back no longer counts for the month");
  assert.equal(await updateBrief(999_999, { status: "won" }, admin), null);
  await sql(`delete from briefs where id = $1`, [id]);
  assert.equal((await briefLog()).length, 0, "the history goes with the client");
});

test("clients a founder writes down are on the board but not in the numbers of the site", async () => {
  const range = rangeFor("7d");
  const before = (await totals(range)).now.briefs;
  const id = await createClient({ name: "Daffa", business: "Kontraktor", reach: "081200000000", source: "Teman", details: "", status: "won", value: 0, currency: "IDR", ownerId: admin }, admin);
  const client = (await getBrief(id))!;
  assert.equal(client.origin, "manual");
  assert.equal(worthOf(client), 0, "a free project is worth nothing, not an unknown amount");
  assert.ok(client.wonAt);
  assert.equal((await totals(range)).now.briefs, before);
  assert.equal((await listBriefs({ status: "won" })).some((brief) => brief.id === id), true);
  assert.equal((await briefLog())[0]!.kind, "created");
});

test("sums keep currencies apart, and half the answers set the answer time", async () => {
  const base = (await listBriefs())[0]!;
  const at = (hours: number) => new Date(Date.parse("2027-01-01T00:00:00Z") + hours * 3600_000).toISOString();
  const brief = (patch: Partial<typeof base>) => ({ ...base, origin: "web" as const, value: null, estimate: null, paid: 0, followAt: "", dueAt: "", at: at(0), answeredAt: null, delivered: true, ...patch });
  const list = [
    brief({ id: 1, status: "new", value: 1_000_000, currency: "IDR" }),
    brief({ id: 2, status: "quoted", value: 300, currency: "USD", answeredAt: at(2) }),
    brief({ id: 3, status: "won", value: 5_000_000, currency: "IDR", answeredAt: at(4), wonAt: at(30), stage: "build", dueAt: "2027-01-06" }),
    brief({ id: 4, status: "lost", answeredAt: at(50), followAt: "2026-12-01" }),
    brief({ id: 5, status: "contacted", answeredAt: at(1), followAt: "2027-01-03" }),
    brief({ id: 6, status: "contacted", answeredAt: at(1), followAt: "2027-01-05" }),
  ];
  assert.deepEqual(worthSum(list), [{ currency: "IDR", total: 6_000_000 }, { currency: "USD", total: 300 }]);
  const pipeline = pipelineOf(list);
  assert.equal(pipeline.open, 4);
  assert.equal(pipeline.winRate, 50);
  assert.equal(pipeline.answerHours, 2);
  const now = new Date("2027-01-04T20:00:00Z"); // 03:00 on the 5th in Jakarta
  assert.deepEqual(tasksFor(list, now).map((task) => [task.kind, task.brief.id, task.days]), [["new", 1, 3], ["overdue", 5, 2], ["today", 6, 0], ["due", 3, 1]]);
  assert.deepEqual(dealsThisMonth(list, now).map((deal) => deal.id), [3]);
  assert.deepEqual(dealsThisMonth(list, new Date("2027-02-04T20:00:00Z")), []);
});

test("days are Jakarta days", () => {
  const now = new Date("2027-01-31T18:00:00Z");
  assert.equal(jakartaDay(now), "2027-02-01");
  assert.equal(daysUntil("2027-02-03", now), 2);
  assert.equal(daysLeftInMonth(now), 28);
  assert.equal(isDay("2027-02-28"), true);
  for (const bad of ["2027-02-30", "27-02-01", "", "2027-2-1", null]) assert.equal(isDay(bad), false, String(bad));
});

test("the target of the month stays within what the arch can show", async () => {
  assert.equal(await monthTarget(), 5);
  await setMonthTarget(8);
  assert.equal(await monthTarget(), 8);
  await setMonthTarget(900);
  assert.equal(await monthTarget(), 21);
});

test("questions are sorted by topic", async () => {
  for (const [question, topic] of [
    ["Berapa harga website untuk kafe?", "price"],
    ["berapa lama bikinnya?", "time"],
    ["How long does a website take?", "time"],
    ["bisa bikin chatbot wa?", "chatbot"],
    ["boleh minta nomor kontak founder", "contact"],
    ["bikin landing page kos", "website"],
    ["halo", "other"],
  ] as const)
    assert.equal(topicOf(question), topic, question);
  await recordChat(person("reader"), { conversation: "c-1", lang: "id", question: "Berapa harga website kos?", reply: "Mulai dari…", mode: "ai", ms: 900 });
  await recordChat(person("reader"), { conversation: "c-1", lang: "id", question: "halo", reply: "Halo", mode: "quick", ms: 5 });
  const range = rangeFor("7d");
  assert.deepEqual(await chatStats(range), { conversations: 1, questions: 2, aiShare: 50, ms: 900 });
  assert.deepEqual(await topTopics(range), [{ label: "price", value: 1 }, { label: "other", value: 1 }]);
});

test("news and search reach every corner and treat signs as letters", async () => {
  await recordBrief(person("clicker"), "ab12cd34ef", { ...wish, name: "100% Jus", business: "" }, true, "/");
  const latest = await news(20);
  for (const kind of ["visit", "demo", "brief", "chat"]) assert.ok(latest.some((item) => item.kind === kind), kind);
  assert.equal(latest.some((item) => item.label.includes("Daffa")), false, "a client written down by hand is no news from the site");
  assert.deepEqual((await searchStudio("daffa")).map((hit) => hit.kind), ["client"]);
  assert.deepEqual((await searchStudio("100%")).map((hit) => hit.title), ["100% Jus"]);
  assert.deepEqual((await searchStudio("AS-AB12CD")).map((hit) => hit.title), ["100% Jus"]);
  assert.ok((await searchStudio("harga")).some((hit) => hit.kind === "chat" && hit.id === "c-1"));
  assert.ok((await searchStudio("adam@")).some((hit) => hit.kind === "user"));
  assert.deepEqual(await searchStudio("x"), []);
  assert.deepEqual(await searchStudio("%%"), []);
});

test("a device can be signed out without showing anyone its token", async () => {
  const [here, there] = [await createSession(admin, "Mozilla/5.0 (Macintosh) Chrome/120"), await createSession(admin, "Mozilla/5.0 (iPhone) Safari")];
  const sessions = await listSessions(admin, here.token);
  assert.equal(sessions.length, 2);
  assert.equal(sessions.filter((session) => session.current).length, 1);
  assert.doesNotMatch(JSON.stringify(sessions), new RegExp(there.token));
  const other = sessions.find((session) => !session.current)!;
  await endSession(admin + 1, other.key);
  assert.ok(await userForToken(there.token), "only the owner of a session can end it");
  await endSession(admin, other.key);
  assert.equal(await userForToken(there.token), null);
  assert.ok(await userForToken(here.token));
});

test("a period is only compared with one that was counted too", async () => {
  assert.equal(await hasBefore({ prevFrom: new Date(Date.now() - 40 * 86_400_000) }), false);
  await sql("insert into pageviews (client_id, visitor, path, lang, at) values ('old-1', 'long-ago', '/', 'en', now() - interval '60 days')");
  assert.equal(await hasBefore({ prevFrom: new Date(Date.now() - 40 * 86_400_000) }), true);
});

test("a CSV keeps text as text", () => {
  const csv = toCsv(["Name", "Price"], [["=HYPERLINK(1)", 5], ['Kopi "Senja", Bandung', null]]);
  assert.equal(csv, "\uFEFFName,Price\r\n'=HYPERLINK(1),5\r\n\"Kopi \"\"Senja\"\", Bandung\",\r\n");
});

test("a reply draft speaks the client's language and never names a price", () => {
  const client = { name: "Budi Santoso", business: "Kopi Senja", services: [], status: "new", stage: "blueprint", lang: "id", origin: "web" } as unknown as Parameters<typeof replyDraft>[0];
  for (const lang of ["id", "en"])
    for (const status of BRIEF_STATUSES)
      for (const stage of STAGES) {
        const text = replyDraft({ ...client, lang, status, stage }, "Adam Mucoffa");
        assert.ok(text.startsWith(lang === "id" ? "Halo Budi,\n\nSaya Adam" : "Hello Budi,\n\nThis is Adam"));
        assert.ok(text.includes("Kopi Senja") && text.endsWith("Adam"));
        assert.doesNotMatch(text, /undefined|Rp|\$|\d/);
      }
});
