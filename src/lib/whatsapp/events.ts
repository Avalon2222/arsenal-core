import { createHmac, timingSafeEqual } from "node:crypto";

/** What the WhatsApp provider (and, in ../instagram/events.ts, Instagram) tells us, reduced to the few fields the dashboard and the assistant need. */

/** Where a conversation takes place. */
export type Channel = "whatsapp" | "instagram";

export type WaStatus = "sent" | "delivered" | "read" | "failed";

export type WaEvent = {
  type: "message" | "status" | "deleted";
  channel: Channel;
  numberId: string;
  wamid: string;
  at: Date;
  inbound: boolean;
  /** Where an outgoing message was written: the WhatsApp Business app on the phone, or the API. */
  origin: "app" | "api";
  kind: string;
  body: string;
  status: WaStatus | null;
  error: string;
  phone: string;
  waId: string;
  name: string;
};

const MAX_BODY = 4000;

/** True when the hex HMAC-SHA256 of the raw body matches the signature header. */
export function signatureValid(rawBody: string, signature: string | null, secret: string): boolean {
  if (!secret || !signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody, "utf8").digest("hex"));
  const given = Buffer.from(signature.trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

type Json = Record<string, unknown>;
const object = (value: unknown): Json => (value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {});
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const digits = (value: unknown): string => text(value).replace(/\D/g, "");

/** Seconds since 1970 as a string, or an ISO date. Anything else, or a time in the future, counts as now. */
function timeOf(value: unknown, now: number): Date {
  const raw = typeof value === "number" ? String(value) : text(value);
  const ms = /^\d+$/.test(raw) ? Number(raw) * 1000 : Date.parse(raw);
  return new Date(Number.isFinite(ms) ? Math.min(ms, now) : now);
}

/** The words of a message: its text, the caption of a file, a pressed button, or the transcript of a voice note. */
function bodyOf(message: Json, kind: string): string {
  const part = object(message[kind]);
  const kapso = object(message.kapso);
  if (kind === "text") return text(part.body);
  if (kind === "audio" || kind === "voice") return text(object(kapso.transcript).text) || text(kapso.transcript);
  if (kind === "button") return text(part.text);
  if (kind === "interactive") {
    const reply = object(part.button_reply ?? part.list_reply);
    return text(reply.title) || text(object(part.body).text);
  }
  if (kind === "location") return [text(part.name), text(part.address)].filter(Boolean).join(", ");
  if (kind === "document") return text(part.caption) || text(part.filename);
  if (kind === "template") return text(kapso.content);
  return text(part.caption);
}

const STATUS_OF: Record<string, WaStatus> = { sent: "sent", delivered: "delivered", read: "read", failed: "failed" };

function readOne(name: string, item: Json, now: number): WaEvent | null {
  const message = object(item.message);
  const conversation = object(item.conversation);
  const kapso = object(message.kapso);
  const wamid = text(message.id);
  const step = name.replace("whatsapp.message.", "");
  if (!wamid || (step !== "received" && !STATUS_OF[step])) return null;
  // Old messages copied in when the number is connected, and messages another app takes care of.
  if (text(kapso.origin) === "history_sync" || kapso.passive === true) return null;
  const kind = text(message.type) || "text";
  if (kind === "reaction") return null;
  const inbound = step === "received";
  const phone = digits(conversation.phone_number) || digits(inbound ? message.from : message.to);
  const waId = text(conversation.business_scoped_user_id) || (inbound ? text(message.from_user_id) : text(message.recipient));
  if (!phone && !waId) return null;
  const failure = object((Array.isArray(kapso.statuses) ? kapso.statuses : []).map(object).find((entry) => entry.status === "failed"));
  const reason = object(Array.isArray(failure.errors) ? failure.errors[0] : undefined);
  return {
    type: step === "received" || step === "sent" ? "message" : "status",
    channel: "whatsapp",
    numberId: text(item.phone_number_id) || text(conversation.phone_number_id),
    wamid,
    at: timeOf(message.timestamp, now),
    inbound,
    origin: text(kapso.origin) === "business_app" ? "app" : "api",
    kind,
    body: bodyOf(message, kind).slice(0, MAX_BODY),
    status: inbound ? null : STATUS_OF[step]!,
    error: step === "failed" ? [text(String(reason.code ?? "")), text(reason.title) || text(reason.message)].filter(Boolean).join(" ").slice(0, 200) : "",
    phone,
    waId,
    name: (text(conversation.contact_name) || text(conversation.username)).slice(0, 120),
  };
}

/** Reads one webhook call, which holds a single event or a batch of them. Unknown events are skipped. */
export function readEvents(name: string, payload: unknown, now = Date.now()): WaEvent[] {
  const body = object(payload);
  const type = name || text(body.type);
  const items = Array.isArray(body.data) ? body.data.map(object) : [body];
  return items.map((item) => readOne(type, item, now)).filter((event): event is WaEvent => event !== null);
}
