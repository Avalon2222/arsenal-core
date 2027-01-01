import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, afterEach, before, test } from "node:test";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";
import { INSTAGRAM_MAX_BYTES, introduceStrangers } from "../src/lib/instagram/api.ts";
import { instagramSignatureValid, readInstagram } from "../src/lib/instagram/events.ts";
import { instagramToken, renewSometimes } from "../src/lib/instagram/token.ts";
import { answer, ingest } from "../src/lib/whatsapp/bot.ts";
import { deliver } from "../src/lib/whatsapp/deliver.ts";
import { HANDOVER, splitBytes, toInstagram } from "../src/lib/whatsapp/format.ts";
import { whatsappPrompt } from "../src/lib/whatsapp/prompt.ts";
import { botEnabled, chatById, chatMessages, isWaiting, listChats, monthUsage, setBotEnabled, waitingCount } from "../src/lib/whatsapp/store.ts";

const US = "17841400000000000";
const API = "https://graph.instagram.com/v27.0";
const realFetch = globalThis.fetch;
let calls: { url: string; body?: { recipient: { id: string }; message: { text: string } }; auth: string }[] = [];
let past: Record<string, { username: string; messages: unknown[] }> = {};
let fails = false;
const renewed = "token-2";
let outgoing = 0;

const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
  process.env.INSTAGRAM_TOKEN = "token-1";
  process.env.INSTAGRAM_APP_SECRET = "app-secret";
  delete process.env.GROQ_API_KEY;
  delete process.env.CHAT_API_KEY;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({ url: String(input), body: init?.body ? JSON.parse(String(init.body)) : undefined, auth: new Headers(init?.headers).get("authorization") ?? "" });
    if (fails) return json({ error: { code: 190, message: "Token expired" } }, 400);
    if (url.pathname === "/refresh_access_token") return json({ access_token: renewed, expires_in: 5_184_000 });
    if (url.pathname.endsWith("/me/messages")) return json({ recipient_id: "x", message_id: `mid.out-${++outgoing}` });
    if (url.pathname.endsWith("/me/conversations")) {
      const found = past[url.searchParams.get("user_id")!];
      return json({ data: found ? [{ id: "c", messages: { data: found.messages } }] : [] });
    }
    const person = past[url.pathname.split("/").at(-1)!];
    return person ? json({ name: "Rina", username: person.username }) : json({ error: { code: 230, message: "User consent is required" } }, 400);
  }) as typeof fetch;
});
afterEach(async () => {
  calls = [];
  fails = false;
  await setBotEnabled(true, "instagram");
});
after(() => {
  globalThis.fetch = realFetch;
  resetDatabase();
});

let counter = 0;
type Dm = { text?: string; mine?: boolean; minutesAgo?: number; mid?: string; extra?: Record<string, unknown> };
const item = (id: string, { text, mine = false, minutesAgo = 0, mid, extra = {} }: Dm) => ({
  sender: { id: mine ? US : id },
  recipient: { id: mine ? id : US },
  timestamp: Date.now() - minutesAgo * 60_000,
  message: { mid: mid ?? `mid.${++counter}`, ...(text === undefined ? {} : { text }), ...(mine ? { is_echo: true } : {}), ...extra },
});
const payload = (...messaging: unknown[]) => ({ object: "instagram", entry: [{ id: US, time: Date.now(), messaging }] });
const receive = (id: string, dm: Dm) => ingest(readInstagram(payload(item(id, dm))));
const sent = () => calls.filter((call) => call.body).map((call) => call.body!);
const chatOf = async (id: string) => (await listChats(200, "instagram")).find((chat) => chat.waId === id)!;

test("only calls signed with the app secret are accepted", () => {
  const body = '{"a":1}';
  const good = `sha256=${createHmac("sha256", "s").update(body).digest("hex")}`;
  assert.equal(instagramSignatureValid(body, good, "s"), true);
  assert.equal(instagramSignatureValid(`${body} `, good, "s"), false);
  assert.equal(instagramSignatureValid(body, good.slice(7), "s"), false);
  assert.equal(instagramSignatureValid(body, null, "s"), false);
  assert.equal(instagramSignatureValid(body, good, ""), false);
});

test("webhook calls become events, and what needs no answer gets none", async () => {
  const [one] = readInstagram(payload(item("1", { text: " hi " })));
  assert.deepEqual([one!.channel, one!.waId, one!.body, one!.inbound], ["instagram", "1", "hi", true]);
  const [echo] = readInstagram(payload(item("1", { text: "Halo", mine: true })));
  assert.deepEqual([echo!.waId, echo!.inbound, echo!.origin], ["1", false, "app"]);
  const [tapped] = readInstagram(payload({ sender: { id: "1" }, recipient: { id: US }, timestamp: 1, postback: { mid: "p", title: "Berapa harganya?" } }));
  assert.deepEqual([tapped!.kind, tapped!.body], ["button", "Berapa harganya?"]);
  assert.equal(readInstagram(payload({ sender: { id: "1" }, recipient: { id: US }, reaction: { mid: "r", action: "react" } })).length, 0);
  assert.equal(readInstagram({ object: "page", entry: [] }).length, 0);
  assert.equal(readInstagram(null).length, 0);
  assert.equal((await receive("10", { extra: { attachments: [{ type: "story_mention" }] } })).length, 0);
  assert.equal((await receive("10", { extra: { attachments: [{ type: "like_heart" }] } })).length, 0);
  assert.equal((await receive("10", { extra: { attachments: [{ type: "ig_reel" }] } })).length, 1);
});

test("the first message and the ones after it are answered, and the second answer does not introduce itself again", async () => {
  const [hi] = await receive("20", { text: "hi" });
  assert.equal(await answer(hi!, 0), "sent");
  const [next] = await receive("20", { text: "berapa harga website?" });
  assert.equal(await answer(next!, 0), "sent");
  const [first, second] = sent();
  assert.equal(first!.recipient.id, "20");
  assert.match(first!.message.text, /assistant|asisten/i);
  assert.match(second!.message.text, /699\.999/);
  assert.doesNotMatch(second!.message.text, /asisten otomatis|\*|~/);
  assert.equal(calls[0]!.url, `${API}/me/messages`);
  assert.equal(calls[0]!.auth, "Bearer token-1");
  assert.equal((await receive("20", { text: "x", mid: "same" })).length, 1);
  assert.equal((await receive("20", { text: "x", mid: "same" })).length, 0, "a repeated call is ignored");
});

test("the echo of our own answer changes nothing, whichever comes first", async () => {
  const [pending] = await receive("21", { text: "halo", minutesAgo: 1 });
  await answer(pending!, 0);
  const own = (await chatMessages(pending!.contactId)).at(-1)!;
  assert.equal(own.author, "bot");
  const mid = String((await sql(`select wamid from wa_messages where id = $1`, [own.id]))[0]!.wamid);
  await receive("21", { text: own.body, mine: true, mid });
  const chat = (await chatById(pending!.contactId))!;
  assert.equal(chat.pausedUntil, null);
  assert.equal((await chatMessages(chat.id)).length, 2);
});

test("someone a founder wrote to before the webhook existed is left to the founder", async () => {
  const at = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  past["30"] = {
    username: "rina.catering",
    messages: [
      { id: "h2", created_time: at(60), from: { id: "30", username: "rina.catering" }, to: { data: [{ id: US, username: "adfastones" }] }, message: "boleh kak" },
      { id: "h1", created_time: at(90), from: { id: US, username: "adfastones" }, to: { data: [{ id: "30", username: "rina.catering" }] }, message: "Halo kak, butuh website?" },
    ],
  };
  const [pending] = await receive("30", { text: "berapa harganya?" });
  await introduceStrangers();
  const chat = await chatOf("30");
  assert.deepEqual([chat.name, chat.handle], ["Rina", "rina.catering"]);
  assert.deepEqual((await chatMessages(chat.id)).map((message) => message.author), ["founder", "customer", "customer"]);
  assert.equal(await answer(pending!, 0), "skipped");
  assert.equal(isWaiting(await chatOf("30"), true), true, "it waits for the founder");
});

test("an older conversation is known but does not block the answer", async () => {
  const old = new Date(Date.now() - 20 * 24 * 3600_000).toISOString();
  past["31"] = { username: "bayu", messages: [{ id: "o1", created_time: old, from: { id: "31", username: "bayu" }, message: "punya laundry kak" }] };
  const [pending] = await receive("31", { text: "berapa harga website?" });
  await introduceStrangers();
  assert.equal(await answer(pending!, 0), "sent");
  assert.equal((await chatMessages(pending!.contactId)).length, 3);
});

test("an unknown person is still answered when Instagram tells nothing about them", async () => {
  const [pending] = await receive("32", { text: "halo" });
  await introduceStrangers();
  assert.equal(await answer(pending!, 0), "sent");
});

test("a founder's own reply in the app keeps the assistant out, and a deleted message disappears", async () => {
  const [first] = await receive("40", { text: "halo", minutesAgo: 10 });
  await answer(first!, 0);
  await receive("40", { text: "Halo, saya Adam.", mine: true, minutesAgo: 5 });
  const [next] = await receive("40", { text: "berapa harganya?", mid: "gone" });
  assert.equal(await answer(next!, 0), "skipped");
  const before = (await chatMessages(next!.contactId)).length;
  await receive("40", { mid: "gone", extra: { is_deleted: true } });
  assert.equal((await chatMessages(next!.contactId)).length, before - 1);
});

test("each channel has its own switch, list and count", async () => {
  await setBotEnabled(false, "instagram");
  assert.equal(await botEnabled("whatsapp"), true);
  const [pending] = await receive("50", { text: "halo" });
  assert.equal(await answer(pending!, 0), "skipped");
  assert.ok((await waitingCount("instagram")) > 0);
  assert.equal(await waitingCount("whatsapp"), 0);
  assert.equal((await listChats(200, "whatsapp")).length, 0);
  assert.ok((await monthUsage("instagram")).replies > 0);
  assert.equal((await monthUsage("whatsapp")).messages, 0);
});

test("a long answer goes out in parts Instagram accepts", async () => {
  const text = `${"Kata é ".repeat(200)}\n\n${"lagi ".repeat(150)}`;
  const parts = splitBytes(text, INSTAGRAM_MAX_BYTES);
  assert.ok(parts.length > 1 && parts.every((part) => part && Buffer.byteLength(part) <= INSTAGRAM_MAX_BYTES));
  assert.equal(parts.join(" ").replace(/\s+/g, " "), text.trim().replace(/\s+/g, " "));
  assert.deepEqual(splitBytes("😀".repeat(3), 4), ["😀", "😀", "😀"]);
  const chat = await chatOf("20");
  await deliver(chat, text, "founder", 1);
  assert.equal(sent().length, parts.length);
  fails = true;
  assert.equal((await deliver(chat, "x", "founder", 1)).error, "190 Token expired");
});

test("answers carry no marks that Instagram would show as they are", () => {
  assert.equal(toInstagram(`~~Rp 5~~ **Rp 3**, lihat [harga](/pricing)\n* satu\n${HANDOVER}`, "id"), "Rp 3, lihat harga: https://adfastones.com/id/pricing\n- satu");
  const prompt = whatsappPrompt({ channel: "instagram", name: "x".repeat(200), first: true });
  assert.ok(prompt.length < 24_000);
  assert.match(prompt, /never send them to Instagram/);
});

test("the token renews itself once a week, is stored encrypted, and a new one in the settings wins", async () => {
  const day = 24 * 3600_000;
  const now = Date.now();
  assert.equal(await renewSometimes(API, now), "fresh");
  assert.equal(await renewSometimes(API, now + 6 * day), "fresh");
  fails = true;
  assert.equal(await renewSometimes(API, now + 8 * day), "failed");
  fails = false;
  assert.equal(await renewSometimes(API, now + 8 * day), "fresh", "not again at once");
  assert.equal(await renewSometimes(API, now + 9.1 * day), "renewed");
  assert.equal(await instagramToken(), "token-2");
  assert.doesNotMatch(String((await sql(`select value from meta where key = 'ig_token'`))[0]!.value), /token-2/);
  process.env.INSTAGRAM_TOKEN = "token-3";
  assert.equal(await instagramToken(), "token-3");
});
