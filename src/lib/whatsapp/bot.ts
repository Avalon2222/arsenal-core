import { site } from "../../content/site.ts";
import { detectLang, quickAnswer } from "../chat/answer.ts";
import { askModel } from "../chat/model.ts";
import type { ChatMessage } from "../chat/model.ts";
import type { Lang } from "../i18n.ts";
import { showTyping } from "../instagram/api.ts";
import { deliver } from "./deliver.ts";
import type { Channel, WaEvent } from "./events.ts";
import { HANDOVER, toInstagram, toWhatsApp } from "./format.ts";
import { focusFor } from "../chat/knowledge.ts";
import { whatsappPrompt } from "./prompt.ts";
import { whatsappConfig } from "./send.ts";
import { botActive, botEnabled, chatById, chatMessages, claimAnswer, deleteMessage, recentBotReplies, saveInbound, saveOutbound, saveStatus, setNeedsHuman, windowOpen } from "./store.ts";
import type { WaMessage } from "./store.ts";

/** People often send one thought in three messages. This short wait catches the quick ones, and a check before sending the slower ones. */
const SETTLE_MS = 1500;
const HISTORY = 10;
/** Enough for any real conversation, and the end of one with another machine. */
export const MAX_REPLIES_PER_HOUR = 20;

/** Kinds of message that ask for an answer. Stickers, hearts and a mention in someone's story do not. */
const ANSWERABLE = new Set(["share", "text", "button", "interactive", "image", "video", "document", "audio", "voice", "location", "contacts", "order"]);

export type Pending = { contactId: number; messageId: number; channel: Channel };

/** Stores webhook events and returns the customers' messages that still need an answer. */
export async function ingest(events: WaEvent[]): Promise<Pending[]> {
  const { numberId } = whatsappConfig();
  const pending = new Map<number, Pending>();
  for (const event of events) {
    // Instagram calls are signed by our own app, which serves one account.
    if (event.channel === "whatsapp" && event.numberId !== numberId) continue;
    if (event.type === "deleted") await deleteMessage(event.wamid);
    else if (event.type === "status") await saveStatus(event.wamid, event.status!, event.error);
    else if (!event.inbound) await saveOutbound(event);
    else {
      const saved = await saveInbound(event);
      if (saved && ANSWERABLE.has(event.kind)) pending.set(saved.contactId, { ...saved, channel: event.channel });
    }
  }
  return [...pending.values()];
}

const words = {
  intro: { en: `Hello, this is ${site.name}'s automatic assistant.`, id: `Halo, ini asisten otomatis ${site.name}.` },
  greeting: { en: "We do websites, AI chatbots, data analytics & dashboards, workflow optimization, AI Content (videos and photos for posts) and daily social media content. What kind of business do you run? I will point you to what fits, with the price.", id: "Kami mengerjakan website, chatbot AI, data analytics & dashboard, workflow optimization, AI Content (video dan foto buat postingan), dan konten sosmed harian. Bisnisnya bergerak di bidang apa? Nanti saya bantu pilihkan yang cocok, lengkap dengan harganya." },
  person: { en: "I do not have the answer to that, so a founder will reply in this chat. What kind of business is it for?", id: "Untuk yang satu ini, founder kami akan membalas langsung di chat ini. Boleh tahu bisnisnya bergerak di bidang apa?" },
  file: { en: "Thank you, we received it. I can only read text, so a founder will look at it and reply here. Feel free to write a short note about it.", id: "Terima kasih, sudah kami terima. Saya hanya bisa membaca teks, jadi founder kami yang akan melihat dan membalas di sini. Boleh juga ditulis singkat isinya tentang apa." },
} satisfies Record<string, Record<Lang, string>>;

const GREETINGS = new Set("hi hai hello hallo halo helo hey hei yo p ping test tes permisi punten salam assalamualaikum assalamu'alaikum assalamu alaikum waalaikumsalam wr wb selamat pagi siang sore malam good morning afternoon evening".split(" "));
const ADDRESSES = new Set("kak kakak ka min admin bro bang mas mbak pak bu gan sis there team guys all adfa stones adfastones".split(" "));

/** Nothing but a hello, so there is no question for the model to think about. */
export function isGreeting(text: string): boolean {
  const tokens = text.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, " ").split(/\s+/).filter(Boolean);
  // "haloooo" is a halo.
  const known = (set: Set<string>, token: string) => set.has(token) || set.has(token.replace(/([a-z])\1+$/, "$1"));
  return tokens.some((token) => known(GREETINGS, token)) && tokens.every((token) => known(GREETINGS, token) || known(ADDRESSES, token));
}

export type Answer = { text: string; handover: boolean; mode: "ai" | "quick" };

/** The answer to the customer's last messages: from the model, or from the site's own content when it is unavailable. */
export async function compose(history: WaMessage[], name = "", phone = "", channel: Channel = "whatsapp", key = process.env.GROQ_API_KEY || process.env.CHAT_API_KEY): Promise<Answer> {
  const format = channel === "instagram" ? toInstagram : toWhatsApp;
  // An Indonesian number is quoted in rupiah, any other in dollars. Instagram shows no number, so there the language decides.
  const currency = phone ? (phone.replace(/\D/g, "").startsWith("62") ? "IDR" : "USD") : undefined;
  // The app's own greeting lands after the customer's message but answers nothing, and a failed message was never seen.
  const seen = history.filter((message) => message.status !== "failed");
  const lastOurs = seen.findLastIndex((message) => message.author === "bot" || message.author === "founder");
  const tail = seen.slice(lastOurs + 1);
  const open = tail.filter((message) => message.author === "customer" && ANSWERABLE.has(message.kind));
  const question = open.map((message) => message.body).filter(Boolean).join("\n").slice(0, 1500);
  const said = seen.filter((message) => message.author === "customer").map((message) => message.body);
  const lang = detectLang(question || said.join(" ") || "halo");
  const first = !seen.some((message) => message.author === "bot");
  const intro = (text: string) => (first && !/asisten|assistant/i.test(text) ? `${words.intro[lang]} ${text}` : text);
  const hasFile = open.some((message) => message.kind !== "text" && message.kind !== "button" && message.kind !== "interactive");
  if (!question) return { text: intro(words.file[lang]), handover: true, mode: "quick" };

  const greeting = !hasFile && open.every((message) => isGreeting(message.body));
  // The very first hello gets its answer at once. A hello later on goes to the model, which knows what was said before.
  if (greeting && seen.length === open.length) {
    const hello = /assalam/i.test(question) ? `Waalaikumsalam, ini asisten otomatis ${site.name}.` : words.intro[lang];
    return { text: `${hello} ${words.greeting[lang]}`, handover: false, mode: "quick" };
  }

  if (key) {
    const ordered = [...seen.slice(0, lastOurs + 1), ...tail.filter((message) => message.author === "auto"), ...open];
    const turns: ChatMessage[] = ordered
      // Calls, reactions and the like leave an empty entry that tells the model nothing.
      .filter((message) => message.body || message.kind !== "other")
      .slice(-HISTORY)
      .map((message) => ({
        role: message.author === "customer" ? "user" : "assistant",
        content: `${message.kind === "text" ? "" : `[${message.kind}] `}${message.body}`.slice(0, 1000) || "[file]",
      }));
    const system: ChatMessage = { role: "system", content: whatsappPrompt({ channel, name, first, focus: focusFor(said), currency }) };
    let handover = hasFile;
    // Now and then a model only hands over and says nothing. Asked again, it answers.
    for (const nudge of [[], [{ role: "system", content: "Your last answer had no words for the customer. Write the helpful answer itself now." }]] satisfies ChatMessage[][]) {
      const result = await askModel(key, [system, ...turns, ...nudge], { maxTokens: 1200, think: true });
      const text = result.reply ? format(result.reply, detectLang(result.reply)) : "";
      console.info(`[${channel}]`, JSON.stringify({ model: result.model || null, attempts: result.attempts, empty: !text }));
      handover ||= Boolean(result.reply?.includes(HANDOVER));
      if (text) return { text: intro(text), handover: !greeting && handover, mode: "ai" };
      if (!result.reply) break;
    }
  }

  const quick = quickAnswer(question, said.slice(0, -open.length), undefined, { onWhatsapp: true, currency });
  if (quick.topic === "greeting" || quick.topic === "identity") return { text: `${words.intro[lang]} ${words.greeting[lang]}`, handover: hasFile, mode: "quick" };
  if (quick.topic === "unknown" || quick.topic === "contact") return { text: intro(words.person[lang]), handover: true, mode: "quick" };
  return { text: intro(format(quick.reply, quick.lang)), handover: hasFile, mode: "quick" };
}

type Timing = {
  settleMs?: number;
  /** Work that has to end before the chat is read, such as fetching what was said earlier. Runs during the wait. */
  ready?: Promise<unknown>;
  /** When the webhook call came in, for the log. */
  since?: number;
};

/** Answers one customer, unless a founder is on it, a newer message arrived, or the assistant is switched off. */
export async function answer({ contactId, messageId, channel }: Pending, { settleMs = SETTLE_MS, ready, since = Date.now() }: Timing = {}): Promise<"sent" | "failed" | "skipped"> {
  await Promise.all([settleMs ? new Promise((resolve) => setTimeout(resolve, settleMs)) : null, ready]);
  /** The chat as it is now, or null when the assistant has to stay out of it. */
  const look = async () => {
    const [chat, history, on] = await Promise.all([chatById(contactId), chatMessages(contactId, 30), botEnabled(channel)]);
    if (!chat || !windowOpen(chat) || !botActive(chat, on)) return null;
    const asked = Date.parse(history.find((message) => message.id === messageId)?.at ?? "");
    // Earlier Instagram messages are copied in after the new one, so a higher id alone does not make a message newer.
    const overtaken = history.some((message) => message.id > messageId && message.author === "customer" && ANSWERABLE.has(message.kind) && !(Date.parse(message.at) < asked - 60_000));
    return overtaken ? null : { chat, history };
  };
  const [now, replies] = await Promise.all([look(), recentBotReplies(contactId)]);
  if (!now || !(await claimAnswer(contactId, messageId))) return "skipped";
  const { chat, history } = now;
  if (replies >= MAX_REPLIES_PER_HOUR) {
    await setNeedsHuman(contactId, true);
    return "skipped";
  }
  const typing = channel === "instagram" ? showTyping(chat.waId) : null;
  const started = Date.now();
  const reply = await compose(history, chat.name, chat.phone, chat.channel);
  const composed = Date.now();
  // Composing takes seconds. A founder who answered meanwhile has the last word, and a newer message gets an answer that covers this one too.
  const [still] = await Promise.all([look(), typing]);
  if (!still) return "skipped";
  const result = await deliver(chat, reply.text, "bot");
  console.info(`[${chat.channel}]`, JSON.stringify({ mode: reply.mode, beforeMs: started - since, composeMs: composed - started, sendMs: Date.now() - composed, totalMs: Date.now() - since }));
  if (reply.handover || result.error) await setNeedsHuman(contactId, true);
  if (result.error) console.error(`[${chat.channel}] send failed`, result.error);
  return result.error ? "failed" : "sent";
}
