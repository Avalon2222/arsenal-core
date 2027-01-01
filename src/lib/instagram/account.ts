import { createHash } from "node:crypto";
import { sql } from "../db/index.ts";

/**
 * Which Instagram account the token belongs to. Meta wants the account id in every address, and an
 * account only reports its messages after the app subscribed to it. Both happen here, once per
 * token, so connecting takes no more than filling in INSTAGRAM_TOKEN and INSTAGRAM_APP_SECRET.
 */

const MESSAGES = "messages,messaging_postbacks,messaging_seen";
/** Comments need one more permission. A token without it still has to bring the messages. */
const FIELDS = [`${MESSAGES},comments`, MESSAGES];
const RETRY_MS = 60_000;

type Call = (path: string, body?: Record<string, unknown>) => Promise<Record<string, unknown>>;
type Kept = { token: string; id: string };

const fingerprint = () => createHash("sha256").update(process.env.INSTAGRAM_TOKEN?.trim() || "").digest("hex").slice(0, 16);

/** Kept in memory as well, because every call to Meta needs it. */
let known: Kept | null = null;
let failed: { token: string; at: number; error: string } | null = null;

/** The id of our account. Throws with Meta's own reason when the connection cannot be made, and then waits a minute before asking again. */
export async function accountId(call: Call, now = Date.now()): Promise<string> {
  const token = fingerprint();
  if (known?.token === token) return known.id;
  const raw = (await sql(`select value from meta where key = 'ig_account'`))[0]?.value;
  const kept = typeof raw === "string" ? (JSON.parse(raw) as Kept) : null;
  if (kept?.token === token) return (known = kept).id;
  if (failed?.token === token && now - failed.at < RETRY_MS) throw new Error(failed.error);
  try {
    const accounts = (await call("me/assigned_instagram_accounts?fields=id,username")).data as { id?: string }[] | undefined;
    const id = accounts?.[0]?.id;
    if (!id) throw new Error("the token covers no Instagram account");
    await call(`${id}/subscribed_apps`, { subscribed_fields: FIELDS[0] }).catch((error) => {
      console.warn("[instagram] comments are not reported", error instanceof Error ? error.message : error);
      return call(`${id}/subscribed_apps`, { subscribed_fields: FIELDS[1] });
    });
    known = { token, id };
    await sql(`insert into meta (key, value) values ('ig_account', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(known)]);
    failed = null;
    return id;
  } catch (error) {
    failed = { token, at: now, error: error instanceof Error ? error.message : "failed" };
    throw error;
  }
}

/** Shown as buttons when someone opens a chat with us for the first time (Instagram's "ice breakers", at most four of 80 characters). A tap arrives as a message and is answered like any other. */
export const OPENERS = ["Berapa harga bikin website?", "Bisa bikin chatbot buat WhatsApp atau Instagram bisnis saya?", "Paket mana yang cocok buat bisnis saya?", "Gimana cara ordernya?"];

let openersTried = "";

/** Puts the questions on the account, once per token and again when they change. A refusal is logged and stops nothing else. */
export async function showOpeners(call: Call): Promise<void> {
  const version = createHash("sha256").update(JSON.stringify([fingerprint(), OPENERS])).digest("hex").slice(0, 16);
  if (openersTried === version) return;
  openersTried = version;
  try {
    if ((await sql(`select value from meta where key = 'ig_openers'`))[0]?.value === version) return;
    const actions = OPENERS.map((question, index) => ({ question, payload: `OPENER_${index + 1}` }));
    await call(`${await accountId(call)}/messenger_profile`, { platform: "instagram", ice_breakers: [{ call_to_actions: actions, locale: "default" }] });
    await sql(`insert into meta (key, value) values ('ig_openers', $1) on conflict (key) do update set value = excluded.value`, [version]);
    console.info("[instagram] openers are on the account");
  } catch (error) {
    console.error("[instagram] openers refused", error instanceof Error ? error.message : error);
  }
}
