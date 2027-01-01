import { saveHistory, setIdentity, strangers } from "../whatsapp/store.ts";
import type { PastMessage, WaChat } from "../whatsapp/store.ts";
import { accountId, showOpeners } from "./account.ts";

/** Meta's own API for the studio's Instagram account ("Instagram API with Unified Login", the only kind a new Meta app gets). */

const DEFAULT_URL = "https://graph.facebook.com/v27.0";
/** Instagram refuses longer messages. */
export const INSTAGRAM_MAX_BYTES = 1000;

/** What we answer Meta's check when the webhook is registered. It proves nothing and guards nothing: the signature on every call does. */
export const VERIFY_TOKEN = "adfastones-instagram";

export function instagramConfig() {
  return {
    url: (process.env.INSTAGRAM_API_URL || DEFAULT_URL).replace(/\/+$/, ""),
    secret: process.env.INSTAGRAM_APP_SECRET?.trim() || "",
  };
}

/** True once the account is connected: a token to answer with and the app secret to trust incoming calls. */
export function instagramReady(): boolean {
  return Boolean(process.env.INSTAGRAM_TOKEN?.trim() && instagramConfig().secret);
}

type Json = Record<string, unknown>;

async function call(path: string, body?: Json): Promise<Json> {
  const response = await fetch(`${instagramConfig().url}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.INSTAGRAM_TOKEN?.trim()}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(12_000),
  });
  const data = (await response.json().catch(() => ({}))) as Json & { error?: { code?: number; message?: string } };
  if (!response.ok || data.error) throw new Error([data.error?.code, data.error?.message].filter(Boolean).join(" ") || `HTTP ${response.status}`);
  return data;
}

/** Connects the account if that has not happened yet. An empty string means it works, anything else is Meta's reason why not. */
export async function instagramProblem(): Promise<string> {
  try {
    await accountId(call);
    await showOpeners(call);
    return "";
  } catch (error) {
    return (error instanceof Error ? error.message : "failed").slice(0, 200);
  }
}

/** Sends one text message. Never throws: a failure comes back as a short reason for the dashboard. */
export async function sendInstagram(to: string, text: string): Promise<{ wamid: string; error?: undefined } | { wamid?: undefined; error: string }> {
  if (!instagramReady()) return { error: "not connected" };
  try {
    const { message_id: id } = await call(`${await accountId(call)}/messages`, { recipient: { id: to }, message: { text } });
    return typeof id === "string" && id ? { wamid: id } : { error: "no message id" };
  } catch (error) {
    return { error: (error instanceof Error ? error.message : "failed").slice(0, 200) };
  }
}

/** Shows "typing…" in the chat while the answer is being written. Instagram ends it by itself, and nothing depends on it. */
export async function showTyping(to: string): Promise<void> {
  try {
    await call(`${await accountId(call)}/messages`, { recipient: { id: to }, sender_action: "typing_on" });
  } catch (error) {
    console.warn("[instagram] typing failed", error instanceof Error ? error.message : error);
  }
}

type Past = { id?: string; created_time?: string; message?: string; from?: { id?: string; username?: string }; to?: { data?: { id?: string; username?: string }[] } };

/** The latest messages with one person, and their username. Instagram returns details of the last 20 only. */
async function conversationWith(id: string): Promise<{ handle: string; messages: PastMessage[] }> {
  const fields = "messages.limit(20){id,created_time,from,to,message}";
  const data = await call(`${await accountId(call)}/conversations?${new URLSearchParams({ platform: "instagram", user_id: id, fields })}`);
  const conversation = (data.data as { messages?: { data?: Past[] } }[] | undefined)?.[0];
  const past = conversation?.messages?.data ?? [];
  const handle = past.flatMap((message) => [message.from, ...(message.to?.data ?? [])]).find((person) => person?.id === id)?.username ?? "";
  const messages = past
    .filter((message) => message.id && Number.isFinite(Date.parse(message.created_time ?? "")))
    .map((message) => ({ id: message.id!, at: new Date(message.created_time!), mine: message.from?.id !== id, body: message.message?.trim() ?? "" }));
  return { handle, messages };
}

/* ---------- comments under our posts ---------- */

/** The id of our own account, to tell our comments from everyone else's. */
export const ourId = () => accountId(call);

export type Post = { caption: string; link: string; reel: boolean };
type Media = { id?: string; caption?: string; permalink?: string; media_product_type?: string };
const toPost = (media: Media): Post => ({ caption: media.caption?.trim() ?? "", link: media.permalink ?? "", reel: media.media_product_type === "REELS" });

export async function postOf(mediaId: string): Promise<Post> {
  return toPost((await call(`${encodeURIComponent(mediaId)}?fields=caption,permalink,media_product_type`)) as Media);
}

/** Answers under the post, where everyone can read it. */
export async function replyToComment(commentId: string, message: string): Promise<{ id: string; error?: undefined } | { id?: undefined; error: string }> {
  try {
    const { id } = await call(`${encodeURIComponent(commentId)}/replies`, { message });
    return typeof id === "string" && id ? { id } : { error: "no comment id" };
  } catch (error) {
    return { error: (error instanceof Error ? error.message : "failed").slice(0, 200) };
  }
}

/** Sends the one direct message Instagram allows per comment, within seven days. */
export async function messageCommenter(commentId: string, text: string): Promise<{ wamid: string; to: string; error?: undefined } | { wamid?: undefined; error: string }> {
  try {
    const { message_id: id, recipient_id: to } = await call(`${await accountId(call)}/messages`, { recipient: { comment_id: commentId }, message: { text } });
    return typeof id === "string" && id ? { wamid: id, to: typeof to === "string" ? to : "" } : { error: "no message id" };
  } catch (error) {
    return { error: (error instanceof Error ? error.message : "failed").slice(0, 200) };
  }
}

export type FoundComment = { id?: string; text?: string; timestamp?: string; username?: string; from?: { id?: string; username?: string }; replies?: { data?: FoundComment[] } };

/** The newest comments under our latest posts, for when Instagram does not report them by itself. */
export async function latestComments(): Promise<{ mediaId: string; post: Post; comments: FoundComment[] }[]> {
  const comment = "id,text,timestamp,username,from";
  const fields = `id,caption,permalink,media_product_type,comments.limit(25){${comment},replies{${comment}}}`;
  const data = await call(`${await accountId(call)}/media?${new URLSearchParams({ fields, limit: "15" })}`);
  return ((data.data as (Media & { comments?: { data?: FoundComment[] } })[] | undefined) ?? []).map((media) => ({ mediaId: media.id ?? "", post: toPost(media), comments: media.comments?.data ?? [] }));
}

/** Finds out who someone is and what was said before. Either half may fail without stopping the other. */
export async function introduce(chat: WaChat): Promise<void> {
  const [past, person] = await Promise.allSettled([conversationWith(chat.waId), call(`${encodeURIComponent(chat.waId)}?fields=name,username`)]);
  for (const result of [past, person]) if (result.status === "rejected") console.warn("[instagram] lookup failed", result.reason instanceof Error ? result.reason.message : result.reason);
  const { name = "", username = "" } = (person.status === "fulfilled" ? person.value : {}) as { name?: string; username?: string };
  if (past.status === "fulfilled") await saveHistory(chat.id, past.value.messages);
  await setIdentity(chat.id, { name, handle: username || (past.status === "fulfilled" ? past.value.handle : "") });
}

/** Runs before the assistant answers, so that it knows the earlier conversation. */
export async function introduceStrangers(): Promise<void> {
  await Promise.all((await strangers()).map(introduce));
}
