import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { SCHEMA, bootstrapAdmins, ensureSchema, openLocal, resetDatabase, useDatabase } from "../src/lib/db/index.ts";
import { recordBrief, recordChat, recordEvent, recordLeave, recordView, saltForToday } from "../src/lib/analytics/record.ts";
import type { Visitor } from "../src/lib/analytics/record.ts";
import { briefCounts, byColumn, funnel, heatmap, listBriefs, listConversations, live, series, topEvents, topPages, topSources, totals, updateBrief } from "../src/lib/analytics/queries.ts";
import { rangeFor, startOfJakartaDay } from "../src/lib/analytics/range.ts";
import { browserOf, deviceOf, isBot, normalizePath, osOf, pathCounts, referrerHost, sourceOf, utmOf, visitorHash } from "../src/lib/analytics/visitor.ts";
import { authenticate, createSession, createUser, deleteSession, listUsers, setRole, userForToken } from "../src/lib/auth/store.ts";
import { hashPassword, passwordProblem, temporaryPassword, verifyPassword } from "../src/lib/auth/password.ts";

const visitor: Visitor = { id: "v1", ip: "1.2.3.4", userAgent: "Mozilla/5.0 (iPhone) Safari", country: "ID", city: "Bandung", host: "adfastones.com" };
const other: Visitor = { ...visitor, id: "v2", userAgent: "Mozilla/5.0 (Windows NT 10.0) Chrome/120" };

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
});

after(() => resetDatabase());

test("visitor codes change with the salt and never contain the address", () => {
  const a = visitorHash("1.2.3.4", "UA", "salt-1");
  const b = visitorHash("1.2.3.4", "UA", "salt-2");
  assert.notEqual(a, b);
  assert.equal(a, visitorHash("1.2.3.4", "UA", "salt-1"));
  assert.doesNotMatch(a, /1\.2\.3\.4/);
  assert.equal(a.length, 20);
});

test("crawlers, devices, browsers and systems are recognised", () => {
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
  assert.equal(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"), false);
  assert.equal(isBot(""), true);
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "phone");
  assert.equal(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)"), "tablet");
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-S918B) Mobile"), "phone");
  assert.equal(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)"), "desktop");
  assert.equal(browserOf("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 Instagram 300.0"), "Instagram");
  assert.equal(browserOf("Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15"), "Safari");
  assert.equal(browserOf("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 Edg/120.0"), "Edge");
  assert.equal(osOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "Windows");
  assert.equal(osOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "iOS");
});

test("sources read like names, and the site's own pages are not referrers", () => {
  assert.equal(referrerHost("https://adfastones.com/id", "adfastones.com"), "");
  assert.equal(referrerHost("https://kos.adfastones.com/", "adfastones.com"), "");
  assert.equal(referrerHost("https://l.instagram.com/?u=x", "adfastones.com"), "l.instagram.com");
  assert.equal(sourceOf({ host: "l.instagram.com" }), "Instagram");
  assert.equal(sourceOf({ host: "www.google.co.id" }), "Google");
  assert.equal(sourceOf({ host: "" }), "Direct");
  assert.equal(sourceOf({ host: "example.org" }), "example.org");
  assert.equal(sourceOf({ utmSource: "tiktok", host: "" }), "TikTok");
  assert.equal(sourceOf({ utmSource: "newsletter", host: "google.com" }), "Newsletter");
  assert.deepEqual(utmOf("?utm_source=ig&utm_medium=bio&utm_campaign=launch"), { utmSource: "ig", utmMedium: "bio", utmCampaign: "launch" });
  assert.equal(utmOf("?ref=linkedin").utmSource, "linkedin");
});

test("dashboard and account pages are never counted, and paths are normalised", () => {
  assert.equal(pathCounts("/"), true);
  assert.equal(pathCounts("/id/work"), true);
  assert.equal(pathCounts("/admin"), false);
  assert.equal(pathCounts("/id/admin/briefs"), false);
  assert.equal(pathCounts("/login"), false);
  assert.equal(pathCounts("/<script>"), false);
  assert.equal(normalizePath("/id/work/?x=1#top"), "/work");
  assert.equal(normalizePath("/id"), "/");
  assert.equal(normalizePath("/en/pricing/"), "/pricing");
});

test("ranges are counted in Jakarta days", () => {
  const now = new Date("2026-12-25T20:30:00Z"); // 03:30 on the 26th in Jakarta
  assert.equal(startOfJakartaDay(now).toISOString(), "2026-12-25T17:00:00.000Z");
  const week = rangeFor("7d", now);
  assert.equal(week.from.toISOString(), "2026-12-19T17:00:00.000Z");
  assert.equal(week.to.toISOString(), "2026-12-26T17:00:00.000Z");
  assert.equal(week.prevTo.toISOString(), "2026-12-18T20:30:00.000Z"); // as much of the week before as has passed of this one
  assert.equal(week.days, 7);
  assert.equal(rangeFor("today", now).unit, "hour");
});

test("page views, events, briefs and chats are stored and summed", async () => {
  await saltForToday();
  assert.equal(await recordView(visitor, "pv-1", { path: "/", lang: "id", referrer: "https://l.instagram.com/", width: 390, utmCampaign: "launch", utmSource: "ig" }), true);
  assert.equal(await recordView(visitor, "pv-1", { path: "/", lang: "id" }), true); // a repeat of the same view changes nothing
  assert.equal(await recordView(visitor, "pv-2", { path: "/id/work", lang: "id", referrer: "https://adfastones.com/id" }), true);
  assert.equal(await recordView(other, "pv-3", { path: "/pricing", lang: "en", referrer: "https://www.google.com/" }), true);
  assert.equal(await recordView(other, "pv-4", { path: "/admin", lang: "en" }), false);
  await recordLeave(visitor, "pv-1", 42, 80);
  await recordEvent(visitor, "contact_view", "/");
  await recordEvent(visitor, "brief_built", "/");
  await recordEvent(visitor, "demo_click", "/", "kos");
  await recordEvent(other, "demo_click", "/pricing", "kos");
  await recordEvent(other, "search", "/pricing", "kosan");
  const brief = { name: "Budi", business: "Kopi", reach: "budi@example.com", services: ["Website"], pack: "Pillar", timeline: "Soon", details: "A landing page please", lang: "id" as const, currency: "IDR" as const, selection: { bundle: "pillar" as const, services: ["automation" as const], video: "one" as const, care: "yearly" as const } };
  const id = await recordBrief(visitor, "b-1", brief, null, "/id");
  assert.equal(await recordBrief(visitor, "b-1", brief, true, "/id"), id);
  await recordChat(other, { conversation: "c-1", lang: "en", question: "Price?", reply: "We agree on it first.", mode: "ai", ms: 800 });
  await recordChat(other, { conversation: "c-1", lang: "en", question: "How long?", reply: "Days.", mode: "ai", ms: 700 });

  const range = rangeFor("7d");
  const { now } = await totals(range);
  assert.equal(now.pageviews, 3);
  assert.equal(now.visits, 2);
  assert.equal(now.briefs, 1);
  assert.equal(now.chats, 1);
  assert.equal(now.avgDuration, 42);
  assert.equal(now.bounceRate, 50);
  assert.equal(now.pagesPerVisit, 1.5);

  const points = await series(range);
  assert.equal(points.length, 7);
  assert.equal(points.at(-1)!.pageviews, 3);
  assert.equal(points.at(-1)!.briefs, 1);
  assert.equal(points[0]!.visits, 0);
  assert.equal((await series(rangeFor("today"))).length, 24);

  const pages = await topPages(range);
  assert.equal(pages[0]!.label, "/");
  assert.equal(pages[0]!.extra2, 42);
  const sources = await topSources(range);
  assert.deepEqual(sources.map((entry) => entry.label).sort(), ["Direct", "Google", "Instagram"]);
  const devices = await byColumn(range, "device");
  assert.deepEqual(devices.map((entry) => entry.label).sort(), ["desktop", "phone"]);
  const stages = await funnel(range);
  assert.deepEqual(stages, { visits: 2, contact: 1, built: 1, sent: 1 });
  const demos = await topEvents(range, "demo_click");
  assert.equal(demos[0]!.label, "kos");
  assert.equal(demos[0]!.value, 2);
  assert.equal(demos[0]!.extra, 2);
  const grid = await heatmap(range);
  assert.equal(grid.flat().reduce((sum, value) => sum + value, 0), 3);
  const current = await live();
  assert.equal(current.visitors, 2);

  const briefs = await listBriefs();
  assert.equal(briefs.length, 1);
  assert.equal(briefs[0]!.delivered, true);
  assert.equal(briefs[0]!.source, "Instagram");
  assert.deepEqual(briefs[0]!.services, ["Website"]);
  // Pillar plus automation is what Keystone holds, for less: the brief is stored and priced as Keystone.
  assert.deepEqual(briefs[0]!.selection, { bundle: "keystone", services: [], video: "one", care: "yearly", social: null, posts: null });
  assert.equal(briefs[0]!.estimate?.once, 4_999_999 + 299_999);
  assert.equal(briefs[0]!.estimate?.yearly, 2_499_999);
  await updateBrief(id, { status: "contacted", notes: "Called on Monday" });
  assert.equal((await briefCounts()).contacted, 1);
  assert.equal((await listBriefs({ status: "contacted" }))[0]!.notes, "Called on Monday");

  const conversations = await listConversations(range);
  assert.equal(conversations.length, 1);
  assert.equal(conversations[0]!.messages, 2);
  assert.equal(conversations[0]!.first, "Price?");
});

test("passwords are hashed, checked and judged", async () => {
  const stored = await hashPassword("correct horse battery");
  assert.match(stored, /^scrypt\$/);
  assert.equal(await verifyPassword("correct horse battery", stored), true);
  assert.equal(await verifyPassword("wrong", stored), false);
  assert.equal(await verifyPassword("x", "garbage"), false);
  assert.equal(passwordProblem("short"), "short");
  assert.equal(passwordProblem("aaaaaaaaaa"), "weak");
  assert.equal(passwordProblem("quartz-ember-4821"), null);
  assert.match(temporaryPassword(), /^[a-z]+-[a-z]+-[a-z]+-\d{4}$/);
});

test("users register once, sign in with the right password and carry a session", async () => {
  const user = await createUser({ email: "Adam@Example.com ", name: "Adam", password: "quartz-ember-4821" });
  assert.ok(user);
  assert.equal(user.email, "adam@example.com");
  assert.equal(user.role, "member");
  assert.equal(await createUser({ email: "adam@example.com", name: "Again", password: "whatever-123" }), null);
  assert.equal(await authenticate("adam@example.com", "nope-nope-nope"), null);
  const signedIn = await authenticate("adam@example.com", "quartz-ember-4821");
  assert.equal(signedIn?.id, user.id);
  const { token } = await createSession(user.id, "test agent");
  assert.equal((await userForToken(token))?.email, "adam@example.com");
  assert.equal(await userForToken("not-a-token"), null);
  await setRole(user.id, "admin");
  assert.equal((await userForToken(token))?.role, "admin");
  assert.equal((await listUsers())[0]!.role, "admin");
  await deleteSession(token);
  assert.equal(await userForToken(token), null);
});

test("the first admins come from ADMIN_BOOTSTRAP and are never overwritten", async () => {
  const query = await openLocal("");
  for (const statement of SCHEMA) await query(statement);
  const hash = await hashPassword("first-password-1");
  const raw = JSON.stringify([
    { email: "Owner@Example.com", name: "Owner", hash },
    { email: "not-an-email", name: "x", hash },
    { nope: true },
  ]);
  assert.equal(await bootstrapAdmins(query, raw), 1);
  assert.equal(await bootstrapAdmins(query, raw), 0);
  assert.equal(await bootstrapAdmins(query, "{bad json"), 0);
  assert.equal(await bootstrapAdmins(query, undefined), 0);
  const rows = await query(`select email, name, role, password_hash from users where email = $1`, ["owner@example.com"]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].role, "admin");
  assert.equal(rows[0].name, "Owner");
  assert.equal(await verifyPassword("first-password-1", String(rows[0].password_hash)), true);
});
