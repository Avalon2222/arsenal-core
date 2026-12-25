import { briefCounts } from "@/lib/analytics/queries";
import { avatarUrl } from "@/lib/auth/avatar";
import { currentUser } from "@/lib/auth/current";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Who is signed in, for the header menu: name, email, role, picture and, for admins, the number of new briefs. Never cached. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  const briefs = user.role === "admin" ? await briefCounts().then((counts) => counts.new).catch(() => 0) : 0;
  const body = { user: { name: user.name, email: user.email, company: user.company, role: user.role, avatar: avatarUrl(user), briefs } };
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
