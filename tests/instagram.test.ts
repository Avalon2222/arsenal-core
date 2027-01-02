import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, afterEach, before, test } from "node:test";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";
import { INSTAGRAM_MAX_BYTES, instagramProblem, introduceStrangers } from "../src/lib/instagram/api.ts";
import { OPENERS } from "../src/lib/instagram/account.ts";
import { answerComment, captionWords, commentPrompt, isKeyword, readComments, sweepComments, writeAnswer } from "../src/lib/instagram/comments.ts";
import type { Post } from "../src/lib/instagram/api.ts";
import { instagramSignatureValid, readInstagram } from "../src/lib/instagram/events.ts";
import { answer, compose, ingest, isGreeting } from "../src/lib/whatsapp/bot.ts";
import { deliver } from "../src/lib/whatsapp/deliver.ts";
import { focusFor } from "../src/lib/chat/knowledge.ts";
import { HANDOVER, splitBytes, toInstagram } from "../src/lib/whatsapp/format.ts";
import { whatsappPrompt } from "../src/lib/whatsapp/prompt.ts";
import { botEnabled, chatById, chatMessages, isWaiting, listChats, monthUsage, setBotEnabled, waitingCount } from "../src/lib/whatsapp/store.ts";

/** A chat that touches everything at once, which makes the longest prompt that is ever sent. */
const BUSY = focusFor(["website dan chatbot buat klinik saya, ada contoh demo? siapa foundernya?"]);
const US = "17841400000000000";
const API = "https://graph.facebook.com/v27.0";
const realFetch = globalThis.fetch;
let calls: { url: string; body?: { recipient: { id: string }; message: { text: string } }; auth: string }[] = [];
let past: Record<string, { username: string; messages: unknown[] }> = {};
let fails = false;
let subscribed = 0;
let openers: { ice_breakers: { call_to_actions: { question: string }[]; locale: string }[] }[] = [];
let outgoing = 0;
let latest: unknown[] = [];
let closedInbox = false;
const CAPTION = "Website showroom mobil yang hidup waktu di-scroll. Mau versi buat showroom kamu? Ketik \"SHOWROOM\" di komentar";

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
    if (url.pathname.endsWith("/me/assigned_instagram_accounts")) return json({ data: [{ id: US, username: "adfastones" }] });
    if (url.pathname.endsWith(`/${US}/subscribed_apps`)) return json({ success: Boolean(++subscribed) });
    if (url.pathname.endsWith(`/${US}/messenger_profile`)) {
      openers.push(JSON.parse(String(init!.body)));
      return json({ result: "success" });
    }
    if (url.pathname.endsWith("/replies")) return json({ id: `reply-${++outgoing}` });
    if (url.pathname.endsWith("/post-1")) return json({ caption: CAPTION, permalink: "https://www.instagram.com/p/abc/", media_product_type: "REELS" });
    if (url.pathname.endsWith(`/${US}/media`)) return json({ data: latest });
    if (closedInbox && url.pathname.endsWith(`/${US}/messages`)) return json({ error: { code: 10, message: "cannot be messaged" } }, 400);
    if (url.pathname.endsWith(`/${US}/messages`)) return json({ recipient_id: "x", message_id: `mid.out-${++outgoing}` });
    if (url.pathname.endsWith(`/${US}/conversations`)) {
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
const sent = () => calls.filter((call) => call.url.endsWith("/messages") && call.body && "message" in call.body).map((call) => call.body!);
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
  assert.equal(await answer(hi!, { settleMs: 0 }), "sent");
  const [next] = await receive("20", { text: "berapa harga website?" });
  assert.equal(await answer(next!, { settleMs: 0 }), "sent");
  const [first, second] = sent();
  assert.equal(first!.recipient.id, "20");
  assert.match(first!.message.text, /assistant|asisten/i);
  assert.match(second!.message.text, /699\.999/);
  assert.doesNotMatch(second!.message.text, /asisten otomatis|\*|~/);
  assert.equal(calls.at(-1)!.url, `${API}/${US}/messages`);
  assert.equal(calls[0]!.auth, "Bearer token-1");
  assert.equal((await receive("20", { text: "x", mid: "same" })).length, 1);
  assert.equal((await receive("20", { text: "x", mid: "same" })).length, 0, "a repeated call is ignored");
});

test("the echo of our own answer changes nothing, whichever comes first", async () => {
  const [pending] = await receive("21", { text: "halo", minutesAgo: 1 });
  await answer(pending!, { settleMs: 0 });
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
  assert.equal(await answer(pending!, { settleMs: 0 }), "skipped");
  assert.equal(isWaiting(await chatOf("30"), true), true, "it waits for the founder");
});

test("an older conversation is known but does not block the answer", async () => {
  const old = new Date(Date.now() - 20 * 24 * 3600_000).toISOString();
  past["31"] = { username: "bayu", messages: [{ id: "o1", created_time: old, from: { id: "31", username: "bayu" }, message: "punya laundry kak" }] };
  const [pending] = await receive("31", { text: "berapa harga website?" });
  await introduceStrangers();
  assert.equal(await answer(pending!, { settleMs: 0 }), "sent");
  assert.equal((await chatMessages(pending!.contactId)).length, 3);
});

test("an unknown person is still answered when Instagram tells nothing about them", async () => {
  const [pending] = await receive("32", { text: "halo" });
  await introduceStrangers();
  assert.equal(await answer(pending!, { settleMs: 0 }), "sent");
});

test("a founder's own reply in the app keeps the assistant out, and a deleted message disappears", async () => {
  const [first] = await receive("40", { text: "halo", minutesAgo: 10 });
  await answer(first!, { settleMs: 0 });
  await receive("40", { text: "Halo, saya Adam.", mine: true, minutesAgo: 5 });
  const [next] = await receive("40", { text: "berapa harganya?", mid: "gone" });
  assert.equal(await answer(next!, { settleMs: 0 }), "skipped");
  const before = (await chatMessages(next!.contactId)).length;
  await receive("40", { mid: "gone", extra: { is_deleted: true } });
  assert.equal((await chatMessages(next!.contactId)).length, before - 1);
});

test("a post or a heart that a founder sends along does not silence the assistant", async () => {
  const [first] = await receive("41", { text: "halo", minutesAgo: 10 });
  await answer(first!, { settleMs: 0 });
  await receive("41", { mine: true, minutesAgo: 5, extra: { attachments: [{ type: "ig_post" }] } });
  await receive("41", { mine: true, minutesAgo: 4, extra: { attachments: [{ type: "like_heart" }] } });
  const [next] = await receive("41", { text: "berapa harganya?" });
  assert.deepEqual((await chatMessages(next!.contactId)).filter((message) => message.author === "founder").map((message) => message.kind), ["share", "sticker"]);
  assert.equal(await answer(next!, { settleMs: 0 }), "sent");
});

test("each channel has its own switch, list and count", async () => {
  await setBotEnabled(false, "instagram");
  assert.equal(await botEnabled("whatsapp"), true);
  const [pending] = await receive("50", { text: "halo" });
  assert.equal(await answer(pending!, { settleMs: 0 }), "skipped");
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
  const prompt = whatsappPrompt({ channel: "instagram", name: "x".repeat(200), first: true, focus: BUSY });
  assert.ok(prompt.length < 19_500);
  assert.match(prompt, /never send them to Instagram/);
});

test("a new token connects the account once, and a refusal is shown with Meta's reason", async () => {
  assert.equal(await instagramProblem(), "");
  assert.equal(subscribed, 1, "subscribed by the first message, not again");
  process.env.INSTAGRAM_TOKEN = "token-2";
  fails = true;
  assert.equal(await instagramProblem(), "190 Token expired");
  const asked = calls.length;
  assert.equal(await instagramProblem(), "190 Token expired");
  assert.equal(calls.length, asked, "Meta is not asked again within a minute");
  fails = false;
  process.env.INSTAGRAM_TOKEN = "token-3";
  assert.equal(await instagramProblem(), "");
  assert.equal(subscribed, 2);
  assert.equal(openers.length, 2, "the opening questions are put on the account once per token");
  assert.deepEqual(openers[0]!.ice_breakers.map(({ call_to_actions: actions, locale }) => [actions.map(({ question }) => question), locale]), [[OPENERS, "default"]]);
  assert.ok(OPENERS.length <= 4 && OPENERS.every((question) => question.length <= 80));
});

test("a bare hello is recognised, and a question that starts with one is not", () => {
  for (const text of ["hi", "Halo kak", "halooo", "Assalamu'alaikum wr wb", "P", "selamat pagi min 👋", "good morning all"]) assert.equal(isGreeting(text), true, text);
  for (const text of ["halo, berapa harganya?", "kak", "", "hi saya punya laundry", "pagi ini bisa meeting?"]) assert.equal(isGreeting(text), false, text);
});

test("the first hello is answered at once, without the model and without calling a founder", async () => {
  const [hello] = await receive("60", { text: "Halo min" });
  assert.equal(await answer(hello!, { settleMs: 0 }), "sent");
  const chat = await chatOf("60");
  assert.equal(chat.needsHuman, false);
  assert.match(sent()[0]!.message.text, /^Halo, ini asisten otomatis ADFA STONES\. Kami mengerjakan/);
  assert.ok(calls.some((call) => (call.body as { sender_action?: string } | undefined)?.sender_action === "typing_on"));
  calls = [];
  const salam = await compose([{ id: 1, at: new Date().toISOString(), author: "customer", origin: "app", kind: "text", body: "Assalamualaikum", status: null, error: "", link: "" }], "", "", "instagram", "a key that must not be used");
  assert.match(salam.text, /^Waalaikumsalam/);
  assert.equal(calls.length, 0);
});

test("a message that arrives while the answer is written gets one answer for both", async () => {
  const [first] = await receive("61", { text: "saya punya laundry" });
  let second: Awaited<ReturnType<typeof receive>> = [];
  const during = globalThis.fetch;
  globalThis.fetch = (async (...args: Parameters<typeof fetch>) => {
    if (!String(args[0]).includes("groq")) return during(...args);
    second = await receive("61", { text: "berapa harga website?" });
    return json({ choices: [{ message: { content: "Laundry, menarik." } }] });
  }) as typeof fetch;
  process.env.GROQ_API_KEY = "k";
  try {
    assert.equal(await answer(first!, { settleMs: 0 }), "skipped");
  } finally {
    globalThis.fetch = during;
    delete process.env.GROQ_API_KEY;
  }
  assert.equal(sent().length, 0);
  assert.equal(await answer(second[0]!, { settleMs: 0 }), "sent");
  assert.match(sent()[0]!.message.text, /699\.999/);
});

const comment = (id: string, text: string, from = "70", { username = `user${from}`, parent = "" } = {}) =>
  readComments({ object: "instagram", entry: [{ id: US, time: 1, changes: [{ field: "comments", value: { comment_id: id, ...(parent ? { parent_id: parent } : {}), from: { id: from, username }, text, media: { id: "post-1" } } }] }] })[0]!;
const publicReplies = () => calls.filter((call) => call.url.endsWith("/replies")).map((call) => ({ on: call.url.split("/").at(-2), text: (call.body as unknown as { message: string }).message }));
const POST: Post = { caption: CAPTION, link: "", reel: true };

test("comments are read in both shapes Meta documents", () => {
  assert.deepEqual([comment("c0", " mau ").id, comment("c0", " mau ").text, comment("c0", "x").mediaId], ["c0", "mau", "post-1"]);
  const [other] = readComments({ object: "instagram", entry: [{ id: US, field: "comments", value: { id: "c9", from: { id: "1", username: "a" }, text: "hi", media: { id: "m" } } }] });
  assert.equal(other!.id, "c9");
  assert.equal(readComments(payload(item("1", { text: "hi" }))).length, 0);
  assert.equal(readInstagram({ object: "instagram", entry: [{ id: US, changes: [] }] }).length, 0);
});

test("the word a caption asks for is recognised", () => {
  assert.deepEqual(captionWords('Mau juga? Ketik "SHOWROOM" atau DM KOS'), ["showroom", "kos"]);
  assert.deepEqual(captionWords("kalau mau, ketik adfastones di komentar"), ["adfastones"]);
  assert.deepEqual(captionWords("Komentar kamu ditunggu, atau DM @adfastones"), []);
  for (const text of ["adfastones", "ADFA STONES", "showroom", "Showroom dong kak", "mau", "info kak"]) assert.equal(isKeyword(text, CAPTION), true, text);
  for (const text of ["@adfastones", "keren banget", "🔥🔥", "showroom itu dulu punya paman saya di Bandung ya"]) assert.equal(isKeyword(text, CAPTION), false, text);
});

test("a keyword comment gets a public reply and the details by message, once, and both are in the dashboard", async () => {
  assert.equal(await answerComment(comment("c1", "adfastones")), "sent");
  const [message] = sent();
  assert.deepEqual(message!.recipient, { comment_id: "c1" });
  assert.match(message!.message.text, /asisten otomatis[\s\S]+brief/);
  assert.ok(Buffer.byteLength(message!.message.text) <= INSTAGRAM_MAX_BYTES);
  const [reply] = publicReplies();
  assert.equal(reply!.on, "c1");
  assert.match(reply!.text, /^@user70 .+DM/);
  assert.equal(await answerComment(comment("c1", "adfastones")), "skipped", "reported twice");
  assert.equal(publicReplies().length, 1);

  const chat = (await listChats(200, "instagram")).find((one) => one.handle === "user70")!;
  const messages = await chatMessages(chat.id);
  assert.deepEqual(messages.filter((one) => one.kind === "comment").map((one) => [one.author, one.link]), [["customer", "https://www.instagram.com/p/abc/"], ["bot", "https://www.instagram.com/p/abc/"]]);
  assert.equal(chat.lastInAt, null, "a comment does not open the 24 hours");
  assert.equal(isWaiting(chat, true), false);
});

test("our own comments and talk between others are left alone", async () => {
  assert.equal(await answerComment(comment("c2", "adfastones", US, { username: "adfastones" })), "skipped");
  assert.equal(await answerComment(comment("c3", "berapa harga website?", "71", { parent: "someone-else" })), "skipped");
  assert.equal(await answerComment(comment("c4", "keren ya min", "72")), "skipped");
  assert.equal(publicReplies().length, 0);
  assert.equal(await answerComment(comment("c5", "@adfastones berapa harga website?", "73", { parent: "someone-else" })), "sent");
  assert.deepEqual(publicReplies().map((reply) => reply.on), ["someone-else"]);
  await setBotEnabled(false, "instagram");
  assert.equal(await answerComment(comment("c6", "adfastones", "74")), "skipped");
});

test("when Instagram refuses the message, the public reply asks for one, and one person cannot keep the assistant busy", async () => {
  closedInbox = true;
  assert.equal(await answerComment(comment("d0", "adfastones", "75")), "sent");
  closedInbox = false;
  assert.match(publicReplies()[0]!.text, /DM kami/);
  for (let i = 1; i < 6; i += 1) await answerComment(comment(`d${i}`, "adfastones", "75"));
  assert.equal(publicReplies().length, 4);
});

test("the model's answer is used, cleaned, and cannot skip a word the caption asked for", async () => {
  const real = globalThis.fetch;
  let said = {};
  globalThis.fetch = (async () => json({ choices: [{ message: { content: JSON.stringify(said) } }] })) as typeof fetch;
  try {
    said = { kind: "praise", reply: "Terima kasih banyak, Kak!\nLihat https://x.id @orang", dm: "tidak dikirim" };
    assert.deepEqual(await writeAnswer("keren banget", POST, "k"), { kind: "praise", reply: "Terima kasih banyak, Kak! Lihat", dm: "", lang: "id" });
    said = { kind: "none", reply: "", dm: "" };
    const kept = await writeAnswer("SHOWROOM", POST, "k");
    assert.equal(kept.kind, "interest");
    assert.ok(kept.reply && kept.dm);
    assert.equal((await writeAnswer("@teman lihat deh", POST, "k")).reply, "");
  } finally {
    globalThis.fetch = real;
  }
  assert.ok(commentPrompt({ ...POST, caption: "website chatbot ".repeat(300) }).length < 24_000);
});

test("comments Instagram did not report are found, except old ones and those answered by hand", async () => {
  const one = (id: string, hours: number, extra = {}) => ({ id, text: "adfastones", timestamp: new Date(Date.now() - hours * 3600_000).toISOString(), from: { id: `s${id}`, username: `s${id}` }, ...extra });
  latest = [{ id: "post-1", caption: CAPTION, permalink: "https://www.instagram.com/p/abc/", comments: { data: [one("e1", 1), one("e2", 100), one("e3", 2, { replies: { data: [{ id: "r", username: "adfastones" }] } })] } }];
  assert.equal(await sweepComments(), 1);
  assert.deepEqual(publicReplies().map((reply) => reply.on), ["e1"]);
  assert.equal(await sweepComments(), 0, "not twice within a minute");
  assert.equal(await sweepComments(Date.now() + 120_000), 0, "already answered");
});

test("a model that only hands over is asked again, and empty entries stay out of what it reads", async () => {
  const real = globalThis.fetch;
  const asked: { messages: { role: string; content: string }[]; reasoning_effort?: string }[] = [];
  globalThis.fetch = (async (_: unknown, init?: RequestInit) => {
    asked.push(JSON.parse(String(init!.body)));
    return json({ choices: [{ message: { content: asked.length === 1 ? HANDOVER : "Budget segitu cukup, Kak." } }] });
  }) as typeof fetch;
  const line = (id: number, author: "customer" | "bot", body: string, kind = "text") => ({ id, at: new Date().toISOString(), author, origin: "app", kind, body, status: null, error: "", link: "" });
  try {
    const reply = await compose([line(1, "customer", "", "other"), line(2, "bot", "Halo"), line(3, "customer", "Saya budget 30 juta")], "", "", "instagram", "k");
    assert.deepEqual([reply.text, reply.mode], ["Budget segitu cukup, Kak.", "ai"]);
    assert.equal(asked.length, 2);
    assert.deepEqual(asked[0]!.messages.slice(1).map((message) => message.content), ["Halo", "Saya budget 30 juta"]);
    assert.equal(asked[0]!.reasoning_effort, "medium");
  } finally {
    globalThis.fetch = real;
  }
  const price = await compose([line(1, "bot", "Halo"), line(2, "customer", "berapa harga website?")], "", "", "instagram", "");
  assert.doesNotMatch(price.text, /dicoret/);
  assert.match(price.text, /Harga launching berlaku/);
});
