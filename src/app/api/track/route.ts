import { after } from "next/server";
import { isEventName, recordEvent, recordLeave, recordView, visitorFrom } from "@/lib/analytics/record";
import { pruneSometimes } from "@/lib/analytics/retention";
import { utmOf } from "@/lib/analytics/visitor";
import { currentUser } from "@/lib/auth/current";
import { originAllowed, rateLimit } from "@/lib/chat/guard";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 10;

const PER_WINDOW = 240;
const ok = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

type Payload = {
  type?: unknown;
  id?: unknown;
  path?: unknown;
  lang?: unknown;
  referrer?: unknown;
  width?: unknown;
  search?: unknown;
  duration?: unknown;
  scroll?: unknown;
  name?: unknown;
  label?: unknown;
  meta?: unknown;
};

/**
 * The site's own, cookie-free statistics. The page sends a beacon when it opens
 * (`view`), when it is left (`leave`, with time on page and scroll depth) and when
 * something worth counting happens (`event`). Crawlers, the founders themselves and
 * browsers that send Do Not Track or Global Privacy Control are not counted.
 * The answer is always empty: statistics must never slow a visitor down.
 */
export async function POST(request: Request) {
  // A preview build shares the database with the live site, but looking at one is not a visit.
  if (process.env.VERCEL_ENV === "preview") return ok();
  if (!hasDatabase() || !originAllowed(request.headers)) return ok();
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  if (rateLimit(`track:${ip}`, Date.now(), PER_WINDOW).blocked) return ok();

  let payload: Payload;
  try {
    const raw = await request.text();
    if (raw.length > 4000) return ok();
    payload = JSON.parse(raw || "{}") as Payload;
  } catch {
    return ok();
  }
  const id = typeof payload.id === "string" && /^[\w-]{8,40}$/.test(payload.id) ? payload.id : "";
  const path = typeof payload.path === "string" ? payload.path.slice(0, 300) : "";
  if (!id || !path) return ok();

  try {
    const visitor = await visitorFrom(request.headers);
    if (!visitor) return ok();
    const me = await currentUser();
    if (me?.role === "admin") return ok();

    if (payload.type === "view") {
      // Ordinary visits also keep the retention promises of the privacy policy, after the answer is sent.
      after(() => pruneSometimes().catch((error) => console.error("[retention]", error instanceof Error ? error.message : error)));
      const width = typeof payload.width === "number" ? payload.width : undefined;
      await recordView(visitor, id, {
        path,
        lang: payload.lang === "id" ? "id" : "en",
        referrer: typeof payload.referrer === "string" ? payload.referrer.slice(0, 500) : "",
        width,
        ...utmOf(typeof payload.search === "string" ? payload.search.slice(0, 500) : ""),
      });
    } else if (payload.type === "leave") {
      await recordLeave(visitor, id, Number(payload.duration) || 0, Number(payload.scroll) || 0);
    } else if (payload.type === "event" && isEventName(payload.name)) {
      const meta = payload.meta && typeof payload.meta === "object" && !Array.isArray(payload.meta) ? (payload.meta as Record<string, unknown>) : undefined;
      await recordEvent(visitor, payload.name, path, typeof payload.label === "string" ? payload.label : undefined, meta);
    }
  } catch (error) {
    console.error("[track]", error instanceof Error ? error.message : error);
  }
  return ok();
}
