import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { hasDatabase } from "@/lib/db";
import { createSession, deleteSession, userForToken } from "./store";
import type { User } from "./store";

export const SESSION_COOKIE = "adfa_session";
/** Not a credential: tells the page scripts to show "Dashboard" instead of "Log in". */
export const ROLE_COOKIE = "adfa_role";

/** The signed-in user for this request, read once and shared by every component. */
export const currentUser = cache(async (): Promise<User | null> => {
  if (!hasDatabase()) return null;
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return await userForToken(token);
  } catch (error) {
    console.error("[auth] session lookup failed", error);
    return null;
  }
});

/**
 * Every dashboard page asks this before it reads anything. The check in the layout is not
 * enough: Next renders a page next to its layout, so the page's data reaches the response
 * even when the layout redirects or refuses.
 */
export async function isAdmin(): Promise<boolean> {
  return (await currentUser())?.role === "admin";
}

export async function currentToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Opens a session for a user and sets the cookies. */
export async function signIn(user: User): Promise<void> {
  const userAgent = (await headers()).get("user-agent") || "";
  const { token, expiresAt } = await createSession(user.id, userAgent);
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", expires: expiresAt });
  jar.set(ROLE_COOKIE, user.role, { httpOnly: false, secure, sameSite: "lax", path: "/", expires: expiresAt });
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(token).catch(() => undefined);
  jar.delete(SESSION_COOKIE);
  jar.delete(ROLE_COOKIE);
}
