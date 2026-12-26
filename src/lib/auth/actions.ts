"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LEGAL_VERSION } from "@/content/legal";
import { claimBriefs } from "@/lib/analytics/queries";
import { visitorFrom } from "@/lib/analytics/record";
import { clientIp } from "@/lib/analytics/visitor";
import { hasDatabase } from "@/lib/db";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { currentToken, currentUser, signIn, signOut } from "./current";
import { allow, CODE_PER_ACCOUNT, LOGIN_PER_ACCOUNT, LOGIN_PER_IP, PASSWORD_PER_ACCOUNT, REGISTER_PER_IP, reset } from "./limits";
import type { Limit } from "./limits";
import { normalizeEmail, passwordProblem, validEmail, verifyPassword } from "./password";
import { parseAvatar } from "./profile";
import { authenticate, createUser, deleteUser, deleteUserSessions, findUserByEmail, removeAvatar, setAvatar, setConsent, setPassword, updateProfile } from "./store";
import type { User } from "./store";
import { checkCode, openTicket, useTicket, userForTicket } from "./two-step";

/** `ticket` is set when the password was right and the form has to ask for a code. */
export type FormState = { error?: string; ok?: string; ticket?: string };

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

async function connectionAllowed(limit: Limit): Promise<boolean> {
  return allow(limit, clientIp(await headers()));
}

/** Checks the password of someone who is already signed in. Returns what went wrong, or null. */
async function passwordError(user: User, password: string): Promise<"too_many" | "current" | null> {
  if (!(await allow(PASSWORD_PER_ACCOUNT, String(user.id)))) return "too_many";
  const stored = await findUserByEmail(user.email);
  return stored && (await verifyPassword(password, stored.passwordHash)) ? null : "current";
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
  if (!(await connectionAllowed(LOGIN_PER_IP))) return { error: "too_many" };
  const email = normalizeEmail(field(form, "email"));
  const password = field(form, "password");
  if (!validEmail(email) || !password) return { error: "wrong" };
  if (!(await allow(LOGIN_PER_ACCOUNT, email))) return { error: "too_many_account" };
  const user = await authenticate(email, password);
  if (!user) return { error: "wrong" };
  await reset(LOGIN_PER_ACCOUNT, email);
  if (user.twoStep) return { ticket: await openTicket(user.id) };
  return finishSignIn(user, form, lang);
}

async function finishSignIn(user: User, form: FormData, lang: Lang): Promise<never> {
  await signIn(user);
  await claimTodaysBriefs(user);
  const fallback = localize(lang, user.role === "admin" ? "/admin" : "/account");
  redirect(await safeNext(field(form, "next"), fallback));
}

/** The second step: the code from the authenticator app, with the ticket that the right password gave. */
export async function loginCodeAction(_previous: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  const ticket = field(form, "ticket");
  if (!hasDatabase()) return { error: "unavailable" };
  if (!(await connectionAllowed(LOGIN_PER_IP))) return { error: "too_many", ticket };
  const user = await userForTicket(ticket);
  if (!user) return { error: "ticket" };
  if (!(await allow(CODE_PER_ACCOUNT, String(user.id)))) return { error: "too_many_account", ticket };
  if (!(await checkCode(user.id, field(form, "code", 20)))) return { error: "code", ticket };
  if (!(await useTicket(ticket))) return { error: "ticket" };
  await reset(CODE_PER_ACCOUNT, String(user.id));
  return finishSignIn(user, form, lang);
}

export async function registerAction(_previous: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  if (!hasDatabase()) return { error: "unavailable" };
  if (!(await connectionAllowed(REGISTER_PER_IP))) return { error: "too_many" };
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
  const problem = passwordProblem(next, user.role === "admin");
  if (problem) return { error: `password_${problem}` };
  if (next !== field(form, "confirm")) return { error: "confirm" };
  const wrong = await passwordError(user, current);
  if (wrong) return { error: wrong };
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
  const wrong = await passwordError(user, field(form, "current"));
  if (wrong) return { error: wrong };
  await signOut();
  await deleteUser(user.id);
  redirect(localize(lang, "/login?deleted=1"));
}
