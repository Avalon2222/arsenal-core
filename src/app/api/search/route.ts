import { LIMIT_PER_WINDOW, originAllowed, rateLimit } from "@/lib/chat/guard";
import { askModel } from "@/lib/chat/model";
import { MAX_QUERY_LENGTH, parsePicks, searchPrompt } from "@/lib/search/ai";
import type { AiResult } from "@/lib/search/ai";
import { normalize } from "@/lib/search/match";

export const runtime = "nodejs";
export const maxDuration = 20;

const SEARCHES_PER_WINDOW = LIMIT_PER_WINDOW * 2;
const CACHE_MS = 15 * 60 * 1000;
const CACHE_MAX = 400;

const cache = new Map<string, { at: number; result: AiResult }>();

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/**
 * The AI half of the site search. The browser sends a query it could not place with
 * certainty; the model picks the catalogue entries that fit and adds one sentence.
 * Without a key, or when every model is busy, the browser keeps its own results. Queries
 * are not logged; repeated queries are answered from a short-lived memory.
 */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  const quota = rateLimit(`search:${ip}`, Date.now(), SEARCHES_PER_WINDOW);
  const quotaHeaders = {
    "RateLimit-Limit": String(SEARCHES_PER_WINDOW),
    "RateLimit-Remaining": String(quota.remaining),
    "RateLimit-Reset": String(quota.resetSeconds),
  };
  if (quota.blocked) return json(429, { error: "rate_limit" }, { ...quotaHeaders, "Retry-After": String(quota.resetSeconds) });

  let payload: { q?: unknown; lang?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 2000) throw new Error("too large");
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad_request" }, quotaHeaders);
  }
  const query = typeof payload.q === "string" ? payload.q.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH) : "";
  const lang = payload.lang === "id" ? "id" : "en";
  if (normalize(query).length < 2) return json(400, { error: "bad_request" }, quotaHeaders);

  const key = process.env.GROQ_API_KEY || process.env.CHAT_API_KEY;
  if (!key) return json(503, { error: "unavailable" }, quotaHeaders);

  const cacheKey = `${lang}:${normalize(query)}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_MS) return json(200, { ...cached.result, mode: "ai", cached: true }, quotaHeaders);

  const started = Date.now();
  const result = await askModel(
    key,
    [
      { role: "system", content: searchPrompt(lang) },
      { role: "user", content: `Search query: ${JSON.stringify(query)}` },
    ],
    { maxTokens: 400, temperature: 0.2, extra: { response_format: { type: "json_object" } } },
  );
  const parsed = result.reply ? parsePicks(result.reply, lang) : null;
  console.info("[search]", JSON.stringify({ ok: Boolean(parsed), model: result.model || null, attempts: result.attempts, picks: parsed?.picks.length ?? 0, ms: Date.now() - started }));
  if (!parsed) return json(503, { error: "unavailable" }, quotaHeaders);

  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(cacheKey, { at: Date.now(), result: parsed });
  return json(200, { ...parsed, mode: "ai" }, quotaHeaders);
}
