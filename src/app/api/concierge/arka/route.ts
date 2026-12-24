import { arkaCors, arkaFacts, arkaOrigin, arkaPrompt, arkaRequest } from "@/lib/chat/arka";
import { LIMIT_PER_WINDOW, rateLimit } from "@/lib/chat/guard";
import { askModel } from "@/lib/chat/model";

export const runtime = "nodejs";
export const maxDuration = 30;

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export function OPTIONS(request: Request) {
  const origin = arkaOrigin(request.headers);
  if (!origin) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: arkaCors(origin) });
}

/**
 * The AI side of the Arka Motor Gallery concierge. The demo answers most questions in the
 * browser from its own data and only sends the ones it cannot answer. The reply comes from
 * the fact sheet the demo publishes; when no model is available the demo falls back to its
 * own answer. Conversations are not logged.
 */
export async function POST(request: Request) {
  const origin = arkaOrigin(request.headers);
  if (!origin) return json(403, { error: "forbidden" });
  const cors = arkaCors(origin);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  const quota = rateLimit(`arka:${ip}`);
  const headers = {
    ...cors,
    "RateLimit-Limit": String(LIMIT_PER_WINDOW),
    "RateLimit-Remaining": String(quota.remaining),
    "RateLimit-Reset": String(quota.resetSeconds),
  };
  if (quota.blocked) return json(429, { error: "rate_limit" }, { ...headers, "Retry-After": String(quota.resetSeconds) });

  let asked: ReturnType<typeof arkaRequest>;
  try {
    const raw = await request.text();
    if (raw.length > 8000) throw new Error("too large");
    asked = arkaRequest(JSON.parse(raw || "{}"));
  } catch {
    asked = null;
  }
  if (!asked) return json(400, { error: "bad_request" }, headers);

  const key = process.env.GROQ_API_KEY || process.env.CHAT_API_KEY;
  if (!key) return json(503, { error: "unavailable" }, headers);

  const facts = await arkaFacts();
  if (!facts) return json(503, { error: "unavailable" }, headers);

  const started = Date.now();
  const result = await askModel(key, [{ role: "system", content: arkaPrompt(facts, asked.lang) }, ...asked.history]);
  console.info("[concierge:arka]", JSON.stringify({ ok: Boolean(result.reply), model: result.model || null, attempts: result.attempts, ms: Date.now() - started }));

  if (!result.reply) return json(503, { error: "unavailable" }, headers);
  return json(200, { reply: result.reply, mode: "ai" }, headers);
}
