import { searchStudio } from "@/lib/analytics/people";
import { isAdmin } from "@/lib/auth/current";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Finds a client, a conversation or an account for the search box of the dashboard. Everyone but an admin sees a page that does not exist. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const hits = await searchStudio(new URL(request.url).searchParams.get("q") ?? "");
  return Response.json({ hits }, { headers: { "Cache-Control": "private, no-store" } });
}
