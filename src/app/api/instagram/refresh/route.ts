import { hasDatabase } from "@/lib/db";
import { instagramConfig, instagramReady } from "@/lib/instagram/api";
import { renewSometimes } from "@/lib/instagram/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Called once a day by the schedule in vercel.json, so the access token is renewed in quiet months too.
 * Anyone may call it: it renews at most once a week and tells nothing.
 */
export async function GET() {
  if (instagramReady() && hasDatabase()) await renewSometimes(instagramConfig().url).catch(() => undefined);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
