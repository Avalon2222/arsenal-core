import { clientIp } from "@/lib/analytics/visitor";
import { allow, FILE_PER_IP, FILE_TOTAL_DAY } from "@/lib/auth/limits";
import { isFileSlot } from "@/content/intake";
import { saveBriefFile } from "@/lib/brief-files";
import { originAllowed } from "@/lib/chat/guard";
import { FILE_LIMITS } from "@/content/intake";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 20;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

const STATUS = { no_brief: 404, type: 415, size: 413, count: 409, full: 507 } as const;

/**
 * Takes one file for a brief that was just sent. The body is the file itself; the brief's
 * own id, known only to the browser that sent it, says where it belongs. The slot and the
 * name arrive as headers. What the file is, is decided here from its bytes.
 */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });
  if (!hasDatabase()) return json(503, { error: "unavailable" });
  const id = request.headers.get("x-brief-id") ?? "";
  const slot = request.headers.get("x-file-slot");
  let name = "";
  try {
    name = decodeURIComponent(request.headers.get("x-file-name") ?? "").slice(0, 200);
  } catch {
    /* an unreadable name is a bad request below */
  }
  if (!/^[\w-]{8,40}$/.test(id) || !isFileSlot(slot) || !name) return json(400, { error: "bad_request" });
  const announced = Number(request.headers.get("content-length") ?? 0);
  if (announced > FILE_LIMITS.bytes) return json(413, { error: "size" });

  try {
    const ip = clientIp(request.headers);
    if (!(await allow(FILE_PER_IP, ip)) || !(await allow(FILE_TOTAL_DAY, "all"))) return json(429, { error: "rate_limit" });
    const bytes = new Uint8Array(await request.arrayBuffer());
    const saved = await saveBriefFile(id, { slot, name, bytes });
    if (!saved.ok) return json(STATUS[saved.reason], { error: saved.reason });
    return json(200, { ok: true, name: saved.name, size: saved.size });
  } catch (error) {
    console.error("[brief-file]", error instanceof Error ? error.message : error);
    return json(500, { error: "failed" });
  }
}
