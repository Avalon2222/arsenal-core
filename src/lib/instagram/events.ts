import { createHmac, timingSafeEqual } from "node:crypto";
import type { WaEvent } from "../whatsapp/events.ts";

/** What Instagram tells us about the studio's inbox, in the same form as the WhatsApp events. */

type Json = Record<string, unknown>;
const object = (value: unknown): Json => (value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {});
const list = (value: unknown): Json[] => (Array.isArray(value) ? value.map(object) : []);
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** True when the "sha256=…" header is the HMAC of the raw body made with our app secret. */
export function instagramSignatureValid(rawBody: string, header: string | null, secret: string): boolean {
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody, "utf8").digest("hex"));
  const given = Buffer.from(header.slice(7).trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Instagram's attachment names, in the words the dashboard knows. */
const KINDS: Record<string, string> = { image: "image", video: "video", audio: "audio", file: "document", share: "share", post: "share", ig_post: "share", reel: "share", ig_reel: "share", story_mention: "story", like_heart: "sticker" };

function kindOf(message: Json): string {
  if (text(message.text)) return "text";
  const type = text(list(message.attachments)[0]?.type);
  return KINDS[type] ?? "other";
}

function readOne(item: Json, now: number): WaEvent | null {
  const message = object(item.message);
  const postback = object(item.postback);
  const seen = object(item.read);
  const outgoing = message.is_echo === true;
  const person = text(object(outgoing ? item.recipient : item.sender).id);
  const id = text(message.mid) || text(postback.mid) || text(seen.mid);
  if (!person || !id) return null;
  const sentAt = Number(item.timestamp);
  const base: WaEvent = {
    type: "message",
    channel: "instagram",
    numberId: "",
    wamid: id,
    at: new Date(Number.isFinite(sentAt) && sentAt > 0 ? Math.min(sentAt, now) : now),
    inbound: !outgoing,
    origin: outgoing && message.app_id !== undefined ? "api" : "app",
    kind: "text",
    body: "",
    status: null,
    error: "",
    phone: "",
    waId: person,
    name: "",
  };
  if (text(seen.mid)) return { ...base, type: "status", status: "read" };
  // A tapped conversation starter arrives as a postback with its question as the title.
  if (text(postback.mid)) return { ...base, kind: "button", body: text(postback.title).slice(0, 4000) };
  if (message.is_deleted === true) return { ...base, type: "deleted" };
  return { ...base, kind: kindOf(message), body: text(message.text).slice(0, 4000), status: outgoing ? "sent" : null };
}

/** Reads one webhook call, which can hold several messages. Reactions, edits and unknown events are skipped. */
export function readInstagram(payload: unknown, now = Date.now()): WaEvent[] {
  const body = object(payload);
  if (body.object !== "instagram") return [];
  return list(body.entry)
    .flatMap((entry) => list(entry.messaging))
    .map((item) => readOne(item, now))
    .filter((event): event is WaEvent => event !== null);
}
