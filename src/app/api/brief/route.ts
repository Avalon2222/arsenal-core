import { markDelivered, recordBrief, visitorFrom } from "@/lib/analytics/record";
import { clientIp } from "@/lib/analytics/visitor";
import { briefCode, readBrief } from "@/lib/brief";
import { LEGAL_VERSION } from "@/content/legal";
import { currentUser } from "@/lib/auth/current";
import { allow, BRIEF_PER_IP, BRIEF_PER_IP_DAY, BRIEF_TOTAL_DAY } from "@/lib/auth/limits";
import { originAllowed } from "@/lib/chat/guard";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 10;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

/**
 * Keeps a copy of every brief in the studio's own database, so it shows up in the
 * dashboard even when the email is slow or lost. The browser calls it once when the
 * visitor presses Send and once more to say whether the email went through.
 */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });
  if (!hasDatabase()) return json(503, { error: "unavailable" });

  let payload: { id?: unknown; brief?: unknown; delivered?: unknown; path?: unknown; consent?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 60_000) throw new Error("too large");
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad_request" });
  }
  const id = typeof payload.id === "string" && /^[\w-]{8,40}$/.test(payload.id) ? payload.id : "";
  const brief = readBrief(payload.brief);
  if (!id || !brief) return json(400, { error: "bad_request" });
  const delivered = typeof payload.delivered === "boolean" ? payload.delivered : null;

  try {
    // News about a brief that is already here is free. Anything else is a new brief and counts,
    // also when it arrives as delivery news because the first call got lost.
    if (delivered !== null && (await markDelivered(id, delivered))) return json(200, { ok: true, code: briefCode(id) });
    const ip = clientIp(request.headers);
    if (!(await allow(BRIEF_PER_IP, ip)) || !(await allow(BRIEF_PER_IP_DAY, ip)) || !(await allow(BRIEF_TOTAL_DAY, "all"))) return json(429, { error: "rate_limit" });
    const visitor = await visitorFrom(request.headers);
    const user = await currentUser();
    await recordBrief(visitor, id, brief, delivered, typeof payload.path === "string" ? payload.path : "/", {
      userId: user?.role === "member" ? user.id : null,
      consent: payload.consent === true ? LEGAL_VERSION : null,
    });
    return json(200, { ok: true, code: briefCode(id) });
  } catch (error) {
    console.error("[brief]", error instanceof Error ? error.message : error);
    return json(500, { error: "failed" });
  }
}
