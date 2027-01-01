import { createHash } from "node:crypto";
import { sql } from "../db/index.ts";

/**
 * Which Instagram account the token belongs to. Meta wants the account id in every address, and an
 * account only reports its messages after the app subscribed to it. Both happen here, once per
 * token, so connecting takes no more than filling in INSTAGRAM_TOKEN and INSTAGRAM_APP_SECRET.
 */

const FIELDS = "messages,messaging_postbacks,messaging_seen";
const RETRY_MS = 60_000;

type Call = (path: string, body?: Record<string, unknown>) => Promise<Record<string, unknown>>;
type Kept = { token: string; id: string };

const fingerprint = () => createHash("sha256").update(process.env.INSTAGRAM_TOKEN?.trim() || "").digest("hex").slice(0, 16);

let failed: { token: string; at: number; error: string } | null = null;

/** The id of our account. Throws with Meta's own reason when the connection cannot be made, and then waits a minute before asking again. */
export async function accountId(call: Call, now = Date.now()): Promise<string> {
  const token = fingerprint();
  const raw = (await sql(`select value from meta where key = 'ig_account'`))[0]?.value;
  const kept = typeof raw === "string" ? (JSON.parse(raw) as Kept) : null;
  if (kept?.token === token) return kept.id;
  if (failed?.token === token && now - failed.at < RETRY_MS) throw new Error(failed.error);
  try {
    const accounts = (await call("me/assigned_instagram_accounts?fields=id,username")).data as { id?: string }[] | undefined;
    const id = accounts?.[0]?.id;
    if (!id) throw new Error("the token covers no Instagram account");
    await call(`${id}/subscribed_apps`, { subscribed_fields: FIELDS });
    await sql(`insert into meta (key, value) values ('ig_account', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ token, id } satisfies Kept)]);
    failed = null;
    return id;
  } catch (error) {
    failed = { token, at: now, error: error instanceof Error ? error.message : "failed" };
    throw error;
  }
}
