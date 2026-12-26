import { briefCounts, briefsForUser } from "@/lib/analytics/queries";
import { recordChat, visitorFrom } from "@/lib/analytics/record";
import { currentUser } from "@/lib/auth/current";
import { quickAnswer } from "@/lib/chat/answer";
import { LIMIT_PER_WINDOW, originAllowed, rateLimit } from "@/lib/chat/guard";
import { focusFor, systemPrompt } from "@/lib/chat/knowledge";
import { askModel } from "@/lib/chat/model";
import type { ChatMessage } from "@/lib/chat/model";
import { personContext } from "@/lib/chat/person";
import type { Person } from "@/lib/chat/person";
import { isCurrency } from "@/content/pricing";
import { hasDatabase } from "@/lib/db";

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
 * GROQ_API_KEY is set, and from the site content otherwise. Questions and answers are
 * kept for a while so the founders can see what visitors ask (see the privacy policy).
 */

/** Writes one exchange to the database without making the visitor wait for it. */
function log(request: Request, payload: { conversation?: unknown; lang?: unknown }, question: string, reply: string, mode: string, ms: number, userId: number | null) {
  if (!hasDatabase()) return;
  const conversation = typeof payload.conversation === "string" && /^[\w-]{8,40}$/.test(payload.conversation) ? payload.conversation : "";
  if (!conversation) return;
  void visitorFrom(request.headers)
    .then((visitor) => recordChat(visitor, { conversation, lang: payload.lang === "id" ? "id" : "en", question, reply, mode, ms, userId }))
    .catch((error) => console.error("[chat] log failed", error instanceof Error ? error.message : error));
}
/** What the assistant may know about the signed-in person: who they are and where their briefs stand. */
async function personFor(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>): Promise<Person> {
  const briefs = user.role === "admin" ? [] : await briefsForUser(user.id).catch(() => []);
  const newBriefs = user.role === "admin" ? await briefCounts().then((counts) => counts.new).catch(() => 0) : undefined;
  return {
    name: user.name,
    role: user.role,
    company: user.company,
    city: user.city,
    briefs: briefs.map((brief) => ({ business: brief.business, status: brief.status, at: brief.at, services: brief.services })),
    newBriefs,
  };
}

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

  let payload: { messages?: unknown; conversation?: unknown; lang?: unknown; currency?: unknown };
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
  // Sent only when the visitor picked a currency on the site.
  const currency = isCurrency(payload.currency) ? payload.currency : undefined;
  const started = Date.now();
  const user = await currentUser();
  const person = user ? await personFor(user) : undefined;
  const quick = () => {
    const reply = quickAnswer(question, earlier, person, { pageLang: payload.lang === "id" ? "id" : "en", currency }).reply;
    log(request, payload, question, reply, "quick", Date.now() - started, user?.id ?? null);
    return json(200, { reply, mode: "quick" }, quotaHeaders);
  };

  const key = process.env.GROQ_API_KEY || process.env.CHAT_API_KEY;
  if (!key) return quick();

  const result = await askModel(key, [{ role: "system", content: systemPrompt(person ? personContext(person) : "", focusFor([...earlier, question]), currency) }, ...history]);
  console.info("[chat]", JSON.stringify({ mode: result.reply ? "ai" : "quick", model: result.model || null, attempts: result.attempts, ms: Date.now() - started }));

  if (!result.reply) return quick();
  log(request, payload, question, result.reply, "ai", Date.now() - started, user?.id ?? null);
  return json(200, { reply: result.reply, mode: "ai" }, quotaHeaders);
}
