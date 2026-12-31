import { createHash } from "node:crypto";
import { saltForToday } from "../analytics/record.ts";
import { sql } from "../db/index.ts";

/**
 * Limits that hold across every server instance, because the count lives in the database.
 * The counter in lib/chat/guard.ts is cheaper but each instance has its own, which is fine
 * for the assistant and too loose for passwords and briefs.
 */
export type Limit = { name: string; max: number; minutes: number };

/** Sign-in attempts from one connection, right or wrong. */
export const LOGIN_PER_IP: Limit = { name: "login-ip", max: 12, minutes: 10 };
/** Wrong passwords for one account, from any number of connections. A right password starts it over. */
export const LOGIN_PER_ACCOUNT: Limit = { name: "login-account", max: 20, minutes: 30 };
/** Wrong sign-in codes for one account. */
export const CODE_PER_ACCOUNT: Limit = { name: "code-account", max: 10, minutes: 30 };
export const REGISTER_PER_IP: Limit = { name: "register-ip", max: 12, minutes: 10 };
/** Password checks by someone who is already signed in: change password, delete account, two-step. */
export const PASSWORD_PER_ACCOUNT: Limit = { name: "password-account", max: 10, minutes: 10 };

export const BRIEF_PER_IP: Limit = { name: "brief-ip", max: 5, minutes: 10 };
export const BRIEF_PER_IP_DAY: Limit = { name: "brief-ip-day", max: 20, minutes: 24 * 60 };
/** Everyone together. The email copy leaves the visitor's browser and does not depend on this. */
export const BRIEF_TOTAL_DAY: Limit = { name: "brief-total-day", max: 300, minutes: 24 * 60 };

/** Files attached to briefs: eight per brief, a few briefs per connection. */
export const FILE_PER_IP: Limit = { name: "file-ip", max: 48, minutes: 60 };
export const FILE_TOTAL_DAY: Limit = { name: "file-total-day", max: 600, minutes: 24 * 60 };

/** Addresses never reach the table: only a hash with the salt of the day. */
async function keyOf(limit: Limit, who: string): Promise<string> {
  return `${limit.name}:${createHash("sha256").update(`${await saltForToday()}|${limit.name}|${who}`).digest("base64url").slice(0, 24)}`;
}

/** Counts one attempt and says whether it is still allowed. Counting first keeps parallel attempts honest. */
export async function allow(limit: Limit, who: string): Promise<boolean> {
  const rows = await sql(
    `insert into rate_limits (key, hits, until) values ($1, 1, now() + make_interval(mins => $2))
     on conflict (key) do update set
       hits = case when rate_limits.until < now() then 1 else rate_limits.hits + 1 end,
       until = case when rate_limits.until < now() then excluded.until else rate_limits.until end
     returning hits`,
    [await keyOf(limit, who), limit.minutes],
  );
  return Number(rows[0]!.hits) <= limit.max;
}

export async function reset(limit: Limit, who: string): Promise<void> {
  await sql(`delete from rate_limits where key = $1`, [await keyOf(limit, who)]);
}

export async function pruneLimits(): Promise<void> {
  await sql(`delete from rate_limits where until < now()`);
}
