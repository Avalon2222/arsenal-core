import { LAUNCH_CLIENTS } from "@/content/pricing";
import { briefCounts } from "@/lib/analytics/queries";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 10;

/**
 * How many launch-price places are left: the first clients minus the briefs the founders have
 * marked as won on the dashboard. The number on the price list follows the real count by itself.
 */
export async function GET() {
  // Without the count the page simply shows no number, so "not known" is an answer and not an error.
  const unknown = () => Response.json({ left: null, of: LAUNCH_CLIENTS }, { headers: { "Cache-Control": "no-store" } });
  if (!hasDatabase()) return unknown();
  try {
    const { won } = await briefCounts();
    const left = Math.max(0, LAUNCH_CLIENTS - won);
    return Response.json({ left, of: LAUNCH_CLIENTS }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } });
  } catch (error) {
    console.error("[launch]", error instanceof Error ? error.message : error);
    return unknown();
  }
}
