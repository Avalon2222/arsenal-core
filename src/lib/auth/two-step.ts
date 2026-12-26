import { randomBytes } from "node:crypto";
import { sql } from "../db/index.ts";
import { findUserById, hashToken } from "./store.ts";
import type { User } from "./store.ts";
import { matchingStep, newSecret } from "./totp.ts";

/** The second step of signing in: a code from an authenticator app, asked after the password. */

export const TICKET_MINUTES = 10;

/** Prepares a secret. It protects nothing until a first code proves that the app has it. */
export async function prepareTwoStep(userId: number): Promise<string> {
  const secret = newSecret();
  await sql(`update users set totp_pending = $2 where id = $1`, [userId, secret]);
  return secret;
}

export async function confirmTwoStep(userId: number, code: string, now = Date.now()): Promise<boolean> {
  const pending = (await sql(`select totp_pending from users where id = $1`, [userId]))[0]?.totp_pending;
  const step = pending ? matchingStep(String(pending), code, now) : null;
  if (step === null) return false;
  return (await sql(`update users set totp_secret = totp_pending, totp_pending = null, totp_step = $2 where id = $1 and totp_pending = $3 returning id`, [userId, step, pending])).length > 0;
}

export async function disableTwoStep(userId: number): Promise<void> {
  await sql(`update users set totp_secret = null, totp_pending = null, totp_step = 0 where id = $1`, [userId]);
}

/** True for a right code that was not used before. Each code works once. */
export async function checkCode(userId: number, code: string, now = Date.now()): Promise<boolean> {
  const secret = (await sql(`select totp_secret from users where id = $1`, [userId]))[0]?.totp_secret;
  const step = secret ? matchingStep(String(secret), code, now) : null;
  if (step === null) return false;
  return (await sql(`update users set totp_step = $2 where id = $1 and totp_step < $2 returning id`, [userId, step])).length > 0;
}

/** A short-lived proof that the password was right, carried by the form that asks for the code. */
export async function openTicket(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await sql(`delete from login_tickets where expires_at < now()`);
  await sql(`insert into login_tickets (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(mins => $3))`, [hashToken(token), userId, TICKET_MINUTES]);
  return token;
}

export async function userForTicket(token: string): Promise<User | null> {
  if (!token || token.length > 200) return null;
  const rows = await sql(`select user_id from login_tickets where token_hash = $1 and expires_at > now()`, [hashToken(token)]);
  return rows[0] ? findUserById(Number(rows[0].user_id)) : null;
}

/** A ticket opens one session. False when it was used or withdrawn in the meantime. */
export async function useTicket(token: string): Promise<boolean> {
  return (await sql(`delete from login_tickets where token_hash = $1 and expires_at > now() returning user_id`, [hashToken(token)])).length > 0;
}
