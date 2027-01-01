import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { sql } from "../db/index.ts";

/**
 * The access token of the Instagram account. Meta's tokens live 60 days and can be renewed from
 * their second day on. The first one comes from INSTAGRAM_TOKEN; renewed ones are kept in the
 * database, encrypted with a key derived from the app secret. A new INSTAGRAM_TOKEN replaces them.
 */

const DAY_MS = 24 * 3600_000;
const RENEW_AFTER_MS = 7 * DAY_MS;

type Kept = { from: string; at: number; token?: string };

const envToken = () => process.env.INSTAGRAM_TOKEN?.trim() || "";
const key = () => createHash("sha256").update(`ig-token:${process.env.INSTAGRAM_APP_SECRET?.trim() || ""}`).digest();
const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex").slice(0, 16);

function seal(text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

function unseal(sealed: string): string {
  try {
    const raw = Buffer.from(sealed, "base64");
    const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

async function kept(): Promise<{ raw: string; value: Kept } | null> {
  const raw = (await sql(`select value from meta where key = 'ig_token'`))[0]?.value;
  if (typeof raw !== "string") return null;
  const value = JSON.parse(raw) as Kept;
  return value.from === fingerprint(envToken()) ? { raw, value } : null;
}

export async function instagramToken(): Promise<string> {
  const first = envToken();
  if (!first) return "";
  const stored = (await kept())?.value.token;
  return (stored && unseal(stored)) || first;
}

/** Renews the token once a week, whoever triggers it. Only one server does the work; after a failure the next try is a day later. */
export async function renewSometimes(apiUrl: string, now = Date.now()): Promise<"renewed" | "failed" | "fresh"> {
  if (!envToken()) return "fresh";
  const current = await kept();
  const write = (value: Kept) => sql(`insert into meta (key, value) values ('ig_token', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(value)]);
  if (!current) {
    await write({ from: fingerprint(envToken()), at: now });
    return "fresh";
  }
  if (now - current.value.at < RENEW_AFTER_MS) return "fresh";
  const claim: Kept = { ...current.value, at: now - RENEW_AFTER_MS + DAY_MS };
  const claimed = await sql(`update meta set value = $1 where key = 'ig_token' and value = $2 returning key`, [JSON.stringify(claim), current.raw]);
  if (!claimed.length) return "fresh";
  try {
    const query = new URLSearchParams({ grant_type: "ig_refresh_token", access_token: await instagramToken() });
    const response = await fetch(`${new URL(apiUrl).origin}/refresh_access_token?${query}`, { signal: AbortSignal.timeout(12_000) });
    const data = (await response.json().catch(() => ({}))) as { access_token?: string; error?: { message?: string } };
    if (!response.ok || !data.access_token) throw new Error(data.error?.message || `HTTP ${response.status}`);
    await write({ from: claim.from, at: now, token: seal(data.access_token) });
    return "renewed";
  } catch (error) {
    console.error("[instagram] token renewal failed", error instanceof Error ? error.message : error);
    return "failed";
  }
}
