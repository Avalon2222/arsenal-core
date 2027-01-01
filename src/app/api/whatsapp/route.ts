import { after } from "next/server";
import { hasDatabase } from "@/lib/db";
import { answer, ingest } from "@/lib/whatsapp/bot";
import { readEvents, signatureValid } from "@/lib/whatsapp/events";
import { whatsappConfig, whatsappReady } from "@/lib/whatsapp/send";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 1_000_000;

const status = (code: number) => new Response(null, { status: code, headers: { "Cache-Control": "no-store" } });

/**
 * Messages on the studio's WhatsApp number arrive here. Only calls signed with our secret count.
 * They are stored first and confirmed at once; the assistant answers after the response, because
 * the provider repeats a call that takes longer than ten seconds.
 */
export async function POST(request: Request) {
  const since = Date.now();
  if (!whatsappReady() || !hasDatabase()) return status(503);
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return status(413);
  if (!signatureValid(raw, request.headers.get("x-webhook-signature"), whatsappConfig().secret)) return status(401);
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return status(400);
  }
  const pending = await ingest(readEvents(request.headers.get("x-webhook-event") || "", payload));
  if (pending.length) {
    after(async () => {
      for (const result of await Promise.allSettled(pending.map((item) => answer(item, { since })))) {
        if (result.status === "rejected") console.error("[whatsapp] answer failed", result.reason instanceof Error ? result.reason.message : result.reason);
      }
    });
  }
  return status(200);
}
