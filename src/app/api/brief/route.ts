import { createHash } from "node:crypto";
import { after } from "next/server";
import { site } from "@/content/site";
import { briefAllowed, briefFields, readBrief } from "@/lib/brief";
import { originAllowed } from "@/lib/chat/guard";

export const runtime = "nodejs";
export const maxDuration = 60;

/** FormSubmit can take up to a minute to answer. The visitor waits this long, then the send finishes in the background. */
const WAIT_MS = 8_000;
const SEND_TIMEOUT_MS = 55_000;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function endpoint(): string | null {
  const explicit = process.env.BRIEF_FORM_ENDPOINT?.trim();
  if (explicit) return explicit;
  return site.contact.email ? `https://formsubmit.co/ajax/${site.contact.email}` : null;
}

/** Forwards a project brief to the studio inbox. Nothing is stored on this server. */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  const key = createHash("sha256").update(ip).digest("hex").slice(0, 16);
  if (!briefAllowed(key)) return json(429, { error: "rate_limit" });

  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 12_000) throw new Error("too large");
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad_request" });
  }

  const brief = readBrief(payload);
  if (!brief) return json(400, { error: "bad_request" });

  const target = endpoint();
  if (!target) return json(503, { error: "not_configured" });

  const origin = request.headers.get("origin") || site.url;
  const delivery = fetch(target, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Origin: origin, Referer: `${origin}/contact` },
    body: JSON.stringify(briefFields(brief, site.name)),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  })
    .then(async (response) => {
      const result = (await response.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      const ok = response.ok && String(result.success) === "true";
      console.info("[brief]", JSON.stringify({ ok, status: response.status, note: ok ? null : String(result.message || "").slice(0, 160) }));
      return ok;
    })
    .catch((error) => {
      console.info("[brief]", JSON.stringify({ ok: false, error: String(error).slice(0, 160) }));
      return false;
    });
  // Keep the function alive until the email is handed over, even after the visitor got an answer.
  after(() => delivery);

  const outcome = await Promise.race([delivery, new Promise<"pending">((resolve) => setTimeout(() => resolve("pending"), WAIT_MS))]);
  if (outcome === false) return json(502, { error: "send_failed" });
  return json(200, { ok: true, pending: outcome === "pending" });
}
