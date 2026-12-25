import { createHash, randomBytes } from "node:crypto";
import { sql } from "../db/index.ts";
import { hashPassword, normalizeEmail, verifyPassword } from "./password.ts";

export type Role = "admin" | "member";

export type User = {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  lastLoginAt: string | null;
};

export const SESSION_DAYS = 30;

function toUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role === "admin" ? "admin" : "member",
    createdAt: new Date(row.created_at as string).toISOString(),
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at as string).toISOString() : null,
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
export async function createUser({ email, name, password, role = "member" }: { email: string; name: string; password: string; role?: Role }): Promise<User | null> {
  const passwordHash = await hashPassword(password);
  const rows = await sql(
    `insert into users (email, name, password_hash, role) values ($1, $2, $3, $4) on conflict (email) do nothing returning *`,
    [normalizeEmail(email), name.trim().slice(0, 80), passwordHash, role],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

/** Checks a password and, when it is right, notes the login time. */
export async function authenticate(email: string, password: string): Promise<User | null> {
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) return null;
  await sql(`update users set last_login_at = now() where id = $1`, [user.id]);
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

export async function setRole(userId: number, role: Role): Promise<void> {
  await sql(`update users set role = $2 where id = $1`, [userId, role]);
}

export async function deleteUser(userId: number): Promise<void> {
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
  if (keepToken) await sql(`delete from sessions where user_id = $1 and token_hash <> $2`, [userId, hashToken(keepToken)]);
  else await sql(`delete from sessions where user_id = $1`, [userId]);
}

export async function pruneSessions(): Promise<void> {
  await sql(`delete from sessions where expires_at < now()`);
}
