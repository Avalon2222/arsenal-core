"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { rateLimit } from "@/lib/chat/guard";
import { hasDatabase } from "@/lib/db";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { currentToken, currentUser, signIn, signOut } from "./current";
import { normalizeEmail, passwordProblem, validEmail, verifyPassword } from "./password";
import { authenticate, createUser, deleteUserSessions, findUserByEmail, setName, setPassword } from "./store";

export type FormState = { error?: string; ok?: string };

const LOGINS_PER_WINDOW = 12;

function field(form: FormData, name: string, max = 200): string {
  const value = form.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

function langOf(form: FormData): Lang {
  return field(form, "lang") === "id" ? "id" : "en";
}

/** Only paths on this site may be used as the "go back to" address after signing in. */
export async function safeNext(value: string, fallback: string): Promise<string> {
  return /^\/(?!\/)[\w\-./?=&#%]*$/.test(value) ? value : fallback;
}

async function tooManyAttempts(prefix: string): Promise<boolean> {
  const ip = ((await headers()).get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  return rateLimit(`${prefix}:${ip}`, Date.now(), LOGINS_PER_WINDOW).blocked;
}

export async function loginAction(_previous: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  if (!hasDatabase()) return { error: "unavailable" };
  if (await tooManyAttempts("login")) return { error: "too_many" };
  const email = normalizeEmail(field(form, "email"));
  const password = field(form, "password");
  if (!validEmail(email) || !password) return { error: "wrong" };
  const user = await authenticate(email, password);
  if (!user) return { error: "wrong" };
  await signIn(user);
  const fallback = localize(lang, user.role === "admin" ? "/admin" : "/account");
  redirect(await safeNext(field(form, "next"), fallback));
}

export async function registerAction(_previous: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  if (!hasDatabase()) return { error: "unavailable" };
  if (await tooManyAttempts("register")) return { error: "too_many" };
  if (field(form, "website")) return { error: "wrong" };
  const name = field(form, "name", 80).trim();
  const email = normalizeEmail(field(form, "email"));
  const password = field(form, "password");
  if (name.length < 2) return { error: "name" };
  if (!validEmail(email)) return { error: "email" };
  const problem = passwordProblem(password);
  if (problem) return { error: `password_${problem}` };
  if (password !== field(form, "confirm")) return { error: "confirm" };
  const user = await createUser({ email, name, password });
  if (!user) return { error: "taken" };
  await signIn(user);
  redirect(await safeNext(field(form, "next"), localize(lang, "/account")));
}

export async function logoutAction(form: FormData): Promise<void> {
  const lang = langOf(form);
  await signOut();
  redirect(localize(lang, "/"));
}

/** Changes the signed-in user's own password and signs out every other device. */
export async function changePasswordAction(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "signed_out" };
  const current = field(form, "current");
  const next = field(form, "password");
  const problem = passwordProblem(next);
  if (problem) return { error: `password_${problem}` };
  if (next !== field(form, "confirm")) return { error: "confirm" };
  const stored = await findUserByEmail(user.email);
  if (!stored || !(await verifyPassword(current, stored.passwordHash))) return { error: "current" };
  await setPassword(user.id, next);
  await deleteUserSessions(user.id, await currentToken());
  return { ok: "password" };
}

export async function updateNameAction(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "signed_out" };
  const name = field(form, "name", 80).trim();
  if (name.length < 2) return { error: "name" };
  await setName(user.id, name);
  return { ok: "name" };
}
