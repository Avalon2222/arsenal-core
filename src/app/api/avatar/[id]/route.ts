import { currentUser } from "@/lib/auth/current";
import { avatarOf } from "@/lib/auth/store";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Serves a user's uploaded profile photo, only to that user and to the admins, as the
 * privacy policy says. The address carries a version (`?v=`), so their own browser may
 * keep a photo for a year: a new upload gets a new address.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = Number(id);
  if (!hasDatabase() || !Number.isInteger(userId) || userId <= 0) return new Response(null, { status: 404 });
  const viewer = await currentUser();
  // The same answer as for a photo that does not exist, so an address tells a stranger nothing.
  if (!viewer || (viewer.id !== userId && viewer.role !== "admin")) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const avatar = await avatarOf(userId).catch((error) => {
    console.error("[avatar] lookup failed", error);
    return null;
  });
  if (!avatar) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const versioned = new URL(request.url).searchParams.has("v");
  return new Response(new Uint8Array(avatar.bytes), {
    headers: {
      "Content-Type": avatar.type,
      "Content-Length": String(avatar.bytes.length),
      "Cache-Control": versioned ? "private, max-age=31536000, immutable" : "private, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
