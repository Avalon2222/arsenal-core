import { after } from "next/server";
import { hasDatabase } from "@/lib/db";
import { instagramConfig, instagramReady, introduceStrangers, VERIFY_TOKEN } from "@/lib/instagram/api";
import { answerComment, readComments } from "@/lib/instagram/comments";
import { instagramSignatureValid, readInstagram } from "@/lib/instagram/events";
import { answer, ingest } from "@/lib/whatsapp/bot";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 1_000_000;

const status = (code: number) => new Response(null, { status: code, headers: { "Cache-Control": "no-store" } });

/** Meta's check when the webhook is registered: it sends a number and wants it back. */
export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const challenge = query.get("hub.challenge") ?? "";
  if (query.get("hub.mode") !== "subscribe" || query.get("hub.verify_token") !== VERIFY_TOKEN || !/^\w{1,200}$/.test(challenge)) return status(403);
  return new Response(challenge, { headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
}

/**
 * Messages to the studio's Instagram account arrive here. Only calls signed with our app secret
 * count. They are stored first and confirmed at once; names, earlier messages and the answer
 * follow after the response.
 */
export async function POST(request: Request) {
  const since = Date.now();
  if (!instagramReady() || !hasDatabase()) return status(503);
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return status(413);
  if (!instagramSignatureValid(raw, request.headers.get("x-hub-signature-256"), instagramConfig().secret)) return status(401);
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return status(400);
  }
  const pending = await ingest(readInstagram(payload));
  const comments = readComments(payload);
  after(async () => {
    const introduced = introduceStrangers().catch((error) => console.error("[instagram] introduction failed", error instanceof Error ? error.message : error));
    for (const result of await Promise.allSettled([...pending.map((item) => answer(item, { ready: introduced, since })), ...comments.map((comment) => answerComment(comment))])) {
      if (result.status === "rejected") console.error("[instagram] answer failed", result.reason instanceof Error ? result.reason.message : result.reason);
    }
    await introduced;
  });
  return status(200);
}
