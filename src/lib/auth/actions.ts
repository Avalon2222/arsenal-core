"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LEGAL_VERSION } from "@/content/legal";
import { claimBriefs } from "@/lib/analytics/queries";
import { visitorFrom } from "@/lib/analytics/record";
import { rateLimit } from "@/lib/chat/guard";
import { hasDatabase } from "@/lib/db";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { currentToken, currentUser, signIn, signOut } from "./current";
import { normalizeEmail, passwordProblem, validEmail, verifyPassword } from "./password";
import { parseAvatar } from "./profile";
import { authenticate, createUser, deleteUser, deleteUserSessions, findUserByEmail, removeAvatar, setAvatar, setConsent, setPassword, updateProfile } from "./store";
import type { User } from "./store";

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

/** Briefs this browser sent today, before signing in, move to the account. Never stands in the way of signing in. */
async function claimTodaysBriefs(user: User): Promise<void> {
  try {
    await claimBriefs(user, (await visitorFrom(await headers()))?.id);
  } catch (error) {
    console.error("[auth] linking briefs failed", error instanceof Error ? error.message : error);
  }
}

/** Both boxes under the sign-up form: the terms with the age rule, and the use of personal data. */
function accepted(form: FormData): boolean {
  return field(form, "accept_terms", 4) === "1" && field(form, "accept_privacy", 4) === "1";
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
  await claimTodaysBriefs(user);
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
  if (!accepted(form)) return { error: "consent" };
  const photo = field(form, "avatar", 400_000);
  const avatar = photo ? parseAvatar(photo) : null;
  if (photo && !avatar) return { error: "photo" };
  const user = await createUser({ email, name, password, profile: { phone: field(form, "phone"), company: field(form, "company") }, avatar, consent: LEGAL_VERSION });
  if (!user) return { error: "taken" };
  await signIn(user);
  await claimTodaysBriefs(user);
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

/** Saves the signed-in user's name, details and photo. A photo arrives as a small data URL made in the browser. */
export async function updateProfileAction(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "signed_out" };
  const name = field(form, "name", 80).trim();
  if (name.length < 2) return { error: "name" };
  const photo = field(form, "avatar", 400_000);
  const avatar = photo ? parseAvatar(photo) : null;
  if (photo && !avatar) return { error: "photo" };
  await updateProfile(user.id, name, { phone: field(form, "phone"), company: field(form, "company"), city: field(form, "city"), bio: field(form, "bio", 400) });
  if (avatar) await setAvatar(user.id, avatar);
  else if (field(form, "avatar_remove", 1) === "1") await removeAvatar(user.id);
  return { ok: "profile" };
}

/** Records that a member accepted the current version of the legal texts. */
export async function acceptLegalAction(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "signed_out" };
  if (!accepted(form)) return { error: "consent" };
  await setConsent(user.id, LEGAL_VERSION);
  revalidatePath("/[lang]/(site)/account", "page");
  return { ok: "accepted" };
}

/** Deletes the signed-in member's own account after a password check. Admins are removed by another admin. */
export async function deleteAccountAction(_previous: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  const user = await currentUser();
  if (!user) return { error: "signed_out" };
  if (user.role === "admin") return { error: "bad" };
  if (await tooManyAttempts("delete")) return { error: "too_many" };
  const stored = await findUserByEmail(user.email);
  if (!stored || !(await verifyPassword(field(form, "current"), stored.passwordHash))) return { error: "current" };
  await signOut();
  await deleteUser(user.id);
  redirect(localize(lang, "/login?deleted=1"));
}
