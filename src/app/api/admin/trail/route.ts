import { eventName } from "@/components/admin/demo";
import { trailOf } from "@/lib/analytics/people";
import { isAdmin } from "@/lib/auth/current";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** What one visitor did, step by step. Admins only. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const code = (new URL(request.url).searchParams.get("v") ?? "").slice(0, 40);
  const steps = code ? await trailOf(code) : [];
  return Response.json({ steps: steps.map((step) => ({ ...step, label: eventName(step.kind, step.label) })) }, { headers: { "Cache-Control": "private, no-store" } });
}
