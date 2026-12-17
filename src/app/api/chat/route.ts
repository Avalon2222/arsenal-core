import { quickAnswer } from "@/lib/chat/answer";
import { LIMIT_PER_WINDOW, originAllowed, rateLimit } from "@/lib/chat/guard";
import { systemPrompt } from "@/lib/chat/knowledge";
import { askModel } from "@/lib/chat/model";
import type { ChatMessage } from "@/lib/chat/model";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_HISTORY = 8;
const MAX_LENGTH = 800;

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/**
 * The site assistant. A visitor's question is answered by a language model when
 * GROQ_API_KEY is set, and from the site content otherwise. Conversations are not logged.
 */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  const quota = rateLimit(ip);
  const quotaHeaders = {
    "RateLimit-Limit": String(LIMIT_PER_WINDOW),
    "RateLimit-Remaining": String(quota.remaining),
    "RateLimit-Reset": String(quota.resetSeconds),
  };
  if (quota.blocked) return json(429, { error: "rate_limit" }, { ...quotaHeaders, "Retry-After": String(quota.resetSeconds) });

  let payload: { messages?: unknown };
  try {
    const raw = await request.text();
    if (raw.length > 20_000) throw new Error("too large");
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad_request" }, quotaHeaders);
  }

  const history: ChatMessage[] = (Array.isArray(payload.messages) ? payload.messages : [])
    .filter(
      (message): message is { role: "user" | "assistant"; content: string } =>
        Boolean(message) && (message.role === "user" || message.role === "assistant") && typeof message.content === "string",
    )
    .slice(-MAX_HISTORY)
    .map((message) => ({ role: message.role, content: message.content.slice(0, MAX_LENGTH) }));

  const last = history[history.length - 1];
  const question = last && last.role === "user" ? last.content.trim() : "";
  if (!question) return json(400, { error: "bad_request" }, quotaHeaders);

  const earlier = history.slice(0, -1).filter((message) => message.role === "user").map((message) => message.content);
  const quick = () => json(200, { reply: quickAnswer(question, earlier).reply, mode: "quick" }, quotaHeaders);

  const key = process.env.GROQ_API_KEY || process.env.CHAT_API_KEY;
  if (!key) return quick();

  const started = Date.now();
  const result = await askModel(key, [{ role: "system", content: systemPrompt() }, ...history]);
  console.info("[chat]", JSON.stringify({ mode: result.reply ? "ai" : "quick", model: result.model || null, attempts: result.attempts, ms: Date.now() - started }));

  if (!result.reply) return quick();
  return json(200, { reply: result.reply, mode: "ai" }, quotaHeaders);
}
