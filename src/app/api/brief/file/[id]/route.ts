import { currentUser } from "@/lib/auth/current";
import { getBriefFile, INLINE_TYPES } from "@/lib/brief-files";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const gone = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

/**
 * Hands a brief's file to a founder, or to the account that sent the brief. Everyone else
 * gets the same "not found" as for a file that does not exist. Files come from strangers,
 * so they are downloads: only plain pictures may be shown in place, and nothing in a file
 * can run on this site (sandbox policy, no type guessing).
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasDatabase()) return gone();
  const { id } = await params;
  if (!/^\d{1,12}$/.test(id)) return gone();
  const user = await currentUser();
  if (!user) return gone();
  const file = await getBriefFile(Number(id));
  if (!file) return gone();
  if (user.role !== "admin" && file.ownerId !== user.id) return gone();
  const inline = new URL(request.url).searchParams.get("view") === "1" && INLINE_TYPES.includes(file.type);
  const ascii = file.name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.bytes.byteLength),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "Cache-Control": "private, no-store",
    },
  });
}
