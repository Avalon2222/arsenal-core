import { avatarUrl } from "@/lib/auth/avatar";
import { currentUser } from "@/lib/auth/current";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Who is signed in, for the header: name, role and picture. Never cached. */
export async function GET() {
  const user = await currentUser();
  const body = user ? { user: { name: user.name, role: user.role, avatar: avatarUrl(user) } } : { user: null };
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
