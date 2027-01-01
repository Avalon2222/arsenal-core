/**
 * Calls an OpenAI-compatible chat API (Groq by default). Models are tried in order;
 * quotas are counted per model, so the fallbacks add capacity rather than just safety.
 * The list is checked against https://console.groq.com/docs/models.
 */
const API_URL = process.env.CHAT_API_URL || "https://api.groq.com/openai/v1/chat/completions";

type ModelChoice = { id: string; extra?: Record<string, unknown> };

const DEFAULT_MODELS: ModelChoice[] = [
  { id: "openai/gpt-oss-120b", extra: { reasoning_effort: "low" } },
  { id: "qwen/qwen3.8-27b", extra: { reasoning_effort: "none" } },
  { id: "llama-3.3-70b-versatile" },
  { id: "minimaxai/minimax-m2.7" },
  { id: "openai/gpt-oss-20b", extra: { reasoning_effort: "low" } },
];

const MAX_TOKENS = 600;
const DEADLINE_MS = 22_000;
const PER_CALL_MS = 12_000;

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type ModelResult = { reply?: string; model?: string; attempts: { model: string; result: string }[] };
export type ModelOptions = {
  maxTokens?: number;
  temperature?: number;
  /** Lets the models that reason think a little longer. Takes about a second more. */
  think?: boolean;
  /** Request fields that not every model accepts (response_format, ...). Dropped on the retry after a 400. */
  extra?: Record<string, unknown>;
};

function modelList(): ModelChoice[] {
  const preferred = (process.env.CHAT_MODEL || "").trim();
  if (!preferred) return DEFAULT_MODELS;
  return [DEFAULT_MODELS.find((model) => model.id === preferred) || { id: preferred }, ...DEFAULT_MODELS.filter((model) => model.id !== preferred)];
}

function clean(text: unknown): string {
  return String(text || "")
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<think>[\s\S]*$/, "")
    // A space between the two halves of a link would show the address as plain text.
    .replace(/\]\s+\((?=https?:|mailto:|\/)/g, "](")
    .trim();
}

class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

async function call(key: string, body: Record<string, unknown>, remainingMs: number): Promise<string> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(Math.max(1000, Math.min(PER_CALL_MS, remainingMs))),
  });
  if (!response.ok) throw new HttpError(response.status);
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return clean(data.choices?.[0]?.message?.content);
}

/** Tries each model in turn. A 400 is retried once without model-specific parameters. */
export async function askModel(key: string, messages: ChatMessage[], options: ModelOptions = {}): Promise<ModelResult> {
  const deadline = Date.now() + DEADLINE_MS;
  const attempts: ModelResult["attempts"] = [];
  const maxTokens = options.maxTokens ?? MAX_TOKENS;
  for (const model of modelList()) {
    for (const full of [true, false]) {
      const remaining = deadline - Date.now();
      if (remaining < 1500) return { attempts };
      const base = { model: model.id, temperature: options.temperature ?? 0.4, messages };
      const body = full ? { ...base, max_completion_tokens: maxTokens, ...(model.extra || {}), ...(options.think && model.id.startsWith("openai/") ? { reasoning_effort: "medium" } : {}), ...(options.extra || {}) } : { ...base, max_tokens: maxTokens };
      try {
        const reply = await call(key, body, remaining);
        if (!reply) throw new Error("empty");
        attempts.push({ model: model.id, result: "ok" });
        return { reply, model: model.id, attempts };
      } catch (error) {
        const status = error instanceof HttpError ? error.status : 0;
        attempts.push({ model: model.id, result: String(status || (error as Error).name || "error") });
        if (status === 401 || status === 403) return { attempts };
        if (status !== 400) break;
      }
    }
  }
  return { attempts };
}
