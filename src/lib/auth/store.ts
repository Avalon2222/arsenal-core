import { createHash, randomBytes } from "node:crypto";
import { sql } from "../db/index.ts";
import { hashPassword, normalizeEmail, verifyPassword } from "./password.ts";
import { cleanProfile } from "./profile.ts";
import type { AvatarImage, Profile } from "./profile.ts";

export type Role = "admin" | "member";

export type User = {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  lastLoginAt: string | null;
  /** When the uploaded photo last changed, or null without one. */
  avatarAt: string | null;
  /** The version of the legal texts this person accepted, or null for accounts from before that was asked. */
  consentVersion: string | null;
  /** True when signing in also asks for a code from an authenticator app. */
  twoStep: boolean;
} & Profile;

export const SESSION_DAYS = 30;

function toUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role === "admin" ? "admin" : "member",
    createdAt: new Date(row.created_at as string).toISOString(),
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at as string).toISOString() : null,
    avatarAt: row.avatar_at ? new Date(row.avatar_at as string).toISOString() : null,
    consentVersion: row.consent_version ? String(row.consent_version) : null,
    twoStep: Boolean(row.totp_secret),
    ...cleanProfile(row),
  };
}

export async function findUserByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
  const rows = await sql(`select * from users where email = $1`, [normalizeEmail(email)]);
  return rows[0] ? { ...toUser(rows[0]), passwordHash: String(rows[0].password_hash) } : null;
}

export async function findUserById(id: number): Promise<User | null> {
  const rows = await sql(`select * from users where id = $1`, [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

/** Adds a user. Returns null when the address is already registered. */
export async function createUser({
  email,
  name,
  password,
  role = "member",
  profile,
  avatar,
  consent = null,
}: {
  email: string;
  name: string;
  password: string;
  role?: Role;
  profile?: Partial<Profile>;
  avatar?: AvatarImage | null;
  /** The version of the legal texts accepted in the sign-up form. */
  consent?: string | null;
}): Promise<User | null> {
  const passwordHash = await hashPassword(password);
  const p = cleanProfile(profile ?? {});
  const rows = await sql(
    `insert into users (email, name, password_hash, role, phone, company, city, bio, consent_version, consent_at) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, case when $9::text is null then null else now() end) on conflict (email) do nothing returning *`,
    [normalizeEmail(email), name.trim().slice(0, 80), passwordHash, role, p.phone, p.company, p.city, p.bio, consent],
  );
  if (!rows[0]) return null;
  const user = toUser(rows[0]);
  if (avatar) return (await setAvatar(user.id, avatar)) ?? user;
  return user;
}

let decoy: Promise<string> | null = null;

/** Checks a password. An unknown address takes as long as a wrong password, so the time tells nothing. */
export async function authenticate(email: string, password: string): Promise<User | null> {
  const user = await findUserByEmail(email);
  const right = await verifyPassword(password, user?.passwordHash ?? (await (decoy ??= hashPassword("nobody"))));
  if (!user || !right) return null;
  const { passwordHash, ...rest } = user;
  void passwordHash;
  return rest;
}

export async function setPassword(userId: number, password: string): Promise<void> {
  await sql(`update users set password_hash = $2 where id = $1`, [userId, await hashPassword(password)]);
}

export async function setName(userId: number, name: string): Promise<void> {
  await sql(`update users set name = $2 where id = $1`, [userId, name.trim().slice(0, 80)]);
}

/** Saves the name and the optional details a person wrote about themselves. */
export async function updateProfile(userId: number, name: string, profile: Partial<Profile>): Promise<void> {
  const p = cleanProfile(profile);
  await sql(`update users set name = $2, phone = $3, company = $4, city = $5, bio = $6 where id = $1`, [userId, name.trim().slice(0, 80), p.phone, p.company, p.city, p.bio]);
}

/** Stores a new profile photo and stamps the user, so the old picture leaves every cache. */
export async function setAvatar(userId: number, avatar: AvatarImage): Promise<User | null> {
  await sql(
    `insert into avatars (user_id, type, data) values ($1, $2, $3) on conflict (user_id) do update set type = excluded.type, data = excluded.data, updated_at = now()`,
    [userId, avatar.type, avatar.data],
  );
  const rows = await sql(`update users set avatar_at = now() where id = $1 returning *`, [userId]);
  return rows[0] ? toUser(rows[0]) : null;
}

export async function removeAvatar(userId: number): Promise<void> {
  await sql(`delete from avatars where user_id = $1`, [userId]);
  await sql(`update users set avatar_at = null where id = $1`, [userId]);
}

/** The stored photo of a user, as bytes ready to serve. */
export async function avatarOf(userId: number): Promise<{ type: string; bytes: Buffer; updatedAt: string } | null> {
  const rows = await sql(`select type, data, updated_at from avatars where user_id = $1`, [userId]);
  const row = rows[0];
  if (!row) return null;
  return { type: String(row.type), bytes: Buffer.from(String(row.data), "base64"), updatedAt: new Date(row.updated_at as string).toISOString() };
}

export async function setRole(userId: number, role: Role): Promise<void> {
  await sql(`update users set role = $2 where id = $1`, [userId, role]);
}

/** Records that someone accepted a version of the legal texts. */
export async function setConsent(userId: number, version: string): Promise<void> {
  await sql(`update users set consent_version = $2, consent_at = now() where id = $1`, [userId, version]);
}

/**
 * Deletes an account with its profile, photo, sessions and conversations. Briefs are part of
 * the studio's correspondence and keep their own retention period, without the account.
 */
export async function deleteUser(userId: number): Promise<void> {
  await sql(`delete from chat_messages where user_id = $1`, [userId]);
  await sql(`update briefs set user_id = null where user_id = $1`, [userId]);
  await sql(`delete from users where id = $1`, [userId]);
}

export async function listUsers(): Promise<User[]> {
  const rows = await sql(`select * from users order by role = 'admin' desc, created_at asc`);
  return rows.map(toUser);
}

export async function countAdmins(): Promise<number> {
  const rows = await sql(`select count(*)::int as n from users where role = 'admin'`);
  return Number(rows[0]?.n ?? 0);
}

/* ---------- sessions: a random token in the cookie, only its hash in the database ---------- */

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("base64url");
}

export async function createSession(userId: number, userAgent = ""): Promise<{ token: string; expiresAt: Date }> {
  await sql(`update users set last_login_at = now() where id = $1`, [userId]);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql(`insert into sessions (token_hash, user_id, expires_at, user_agent) values ($1, $2, $3, $4)`, [hashToken(token), userId, expiresAt.toISOString(), userAgent.slice(0, 300)]);
  return { token, expiresAt };
}

/** The user behind a session token, or null when it is unknown or expired. */
export async function userForToken(token: string): Promise<User | null> {
  if (!token || token.length > 200) return null;
  const rows = await sql(
    `select u.* from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

export async function deleteSession(token: string): Promise<void> {
  await sql(`delete from sessions where token_hash = $1`, [hashToken(token)]);
}

/** Signs the user out everywhere, for example after a password change. */
export async function deleteUserSessions(userId: number, keepToken?: string): Promise<void> {
  await sql(`delete from login_tickets where user_id = $1`, [userId]);
  if (keepToken) await sql(`delete from sessions where user_id = $1 and token_hash <> $2`, [userId, hashToken(keepToken)]);
  else await sql(`delete from sessions where user_id = $1`, [userId]);
}

export type Device = { key: string; at: string; userAgent: string; current: boolean };

/** Where an account is signed in. The key is the start of a hash: enough to name a session, useless for signing in. */
export async function listSessions(userId: number, token?: string): Promise<Device[]> {
  const rows = await sql(`select token_hash, created_at, user_agent from sessions where user_id = $1 and expires_at > now() order by created_at desc limit 30`, [userId]);
  const mine = token ? hashToken(token) : "";
  return rows.map((row) => ({ key: String(row.token_hash).slice(0, 16), at: new Date(row.created_at as string).toISOString(), userAgent: String(row.user_agent ?? ""), current: row.token_hash === mine }));
}

export async function endSession(userId: number, key: string): Promise<void> {
  if (key.length === 16) await sql(`delete from sessions where user_id = $1 and left(token_hash, 16) = $2`, [userId, key]);
}

export async function pruneSessions(): Promise<void> {
  await sql(`delete from sessions where expires_at < now()`);
}
