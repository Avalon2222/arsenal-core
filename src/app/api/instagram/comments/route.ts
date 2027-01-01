import { after } from "next/server";
import { hasDatabase } from "@/lib/db";
import { instagramReady } from "@/lib/instagram/api";
import { sweepComments } from "@/lib/instagram/comments";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Called by a timer, for comments that Instagram did not report. It needs no password: it takes no
 * input, tells nothing, and does its work at most once in 50 seconds, whoever calls.
 */
export function GET() {
  const ready = instagramReady() && hasDatabase();
  if (ready) after(() => sweepComments().catch((error) => console.error("[instagram] looking for comments failed", error instanceof Error ? error.message : error)));
  return new Response(null, { status: ready ? 204 : 503, headers: { "Cache-Control": "no-store" } });
}
