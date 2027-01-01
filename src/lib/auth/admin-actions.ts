"use server";

import { revalidatePath } from "next/cache";
import { isCurrency } from "@/content/pricing";
import { isBriefStatus, isDay, isStage } from "@/lib/analytics/board";
import { createClient, setMonthTarget } from "@/lib/analytics/clients";
import { deleteBrief, updateBrief } from "@/lib/analytics/queries";
import type { BriefPatch } from "@/lib/analytics/queries";
import { deliver } from "@/lib/whatsapp/deliver";
import { chatById, deleteChat, setBotEnabled, setChatBot, setNeedsHuman, windowOpen } from "@/lib/whatsapp/store";
import { currentToken, currentUser } from "./current";
import { allow, CODE_PER_ACCOUNT, PASSWORD_PER_ACCOUNT } from "./limits";
import { passwordProblem, temporaryPassword, verifyPassword } from "./password";
import { countAdmins, deleteUser, deleteUserSessions, endSession, findUserByEmail, findUserById, setPassword, setRole } from "./store";
import { otpauthUri } from "./totp";
import { checkCode, confirmTwoStep, disableTwoStep, prepareTwoStep } from "./two-step";
import { encode } from "uqr";
import type { FormState } from "./actions";

async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== "admin") throw new Error("admin only");
  return user;
}

function field(form: FormData, name: string, max = 4000): string {
  const value = form.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

const MAX_MONEY = 100_000_000_000;
const money = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= MAX_MONEY;

/** Only a founder can take care of a client. */
async function isOwner(id: unknown): Promise<boolean> {
  return typeof id === "number" && Number.isInteger(id) && (await findUserById(id))?.role === "admin";
}

/**
 * Changes one client: its column on the board, who takes care of it, the money, the dates, the notes.
 * The patch comes from the browser, so every field is checked and anything unknown is dropped.
 */
export async function clientUpdateAction(id: number, patch: BriefPatch): Promise<{ ok: boolean }> {
  const me = await requireAdmin();
  if (!Number.isInteger(id) || !patch || typeof patch !== "object") return { ok: false };
  const clean: BriefPatch = {};
  if (isBriefStatus(patch.status)) clean.status = patch.status;
  if (isStage(patch.stage)) clean.stage = patch.stage;
  if (isCurrency(patch.currency)) clean.currency = patch.currency;
  if (patch.value === null || money(patch.value)) clean.value = patch.value;
  if (money(patch.paid)) clean.paid = patch.paid;
  if (patch.followAt === "" || isDay(patch.followAt)) clean.followAt = patch.followAt;
  if (patch.dueAt === "" || isDay(patch.dueAt)) clean.dueAt = patch.dueAt;
  if (typeof patch.notes === "string") clean.notes = patch.notes;
  if (patch.ownerId === null || (await isOwner(patch.ownerId))) clean.ownerId = patch.ownerId;
  const ok = Boolean(await updateBrief(id, clean, me.id));
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return { ok };
}

/** Writes down a client who did not come through the brief form. */
export async function clientCreateAction(_previous: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const text = (name: string, max: number) => field(form, name, max).trim();
  const name = text("name", 120);
  if (!name) return { error: "name" };
  const status = field(form, "status", 20);
  const digits = field(form, "value", 20).replace(/\D/g, "");
  const currency = field(form, "currency", 3);
  const owner = Number(field(form, "owner", 20));
  const id = await createClient(
    {
      name,
      business: text("business", 160),
      reach: text("reach", 160),
      source: text("source", 60),
      details: text("details", 4000),
      status: isBriefStatus(status) ? status : "new",
      value: digits && money(Number(digits)) ? Number(digits) : null,
      currency: isCurrency(currency) ? currency : "IDR",
      ownerId: (await isOwner(owner)) ? owner : null,
    },
    me.id,
  );
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return { ok: String(id) };
}

export async function targetAction(target: number): Promise<void> {
  await requireAdmin();
  if (!Number.isInteger(target)) return;
  await setMonthTarget(target);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

/** Signs one of the admin's own devices out. */
export async function sessionEndAction(form: FormData): Promise<void> {
  const me = await requireAdmin();
  await endSession(me.id, field(form, "key", 20));
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export async function sessionsEndAction(): Promise<void> {
  const me = await requireAdmin();
  await deleteUserSessions(me.id, await currentToken());
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export async function clientDeleteAction(id: number): Promise<void> {
  await requireAdmin();
  if (!Number.isInteger(id)) return;
  await deleteBrief(id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

/** Makes a user an admin or a member. The last admin cannot be demoted, and nobody can demote themselves. */
export async function userRoleAction(form: FormData): Promise<void> {
  const me = await requireAdmin();
  const id = Number(field(form, "id", 20));
  const role = field(form, "role", 10);
  if (!Number.isInteger(id) || (role !== "admin" && role !== "member") || id === me.id) return;
  if (role === "member") {
    const target = await findUserById(id);
    if (target?.role === "admin" && (await countAdmins()) <= 1) return;
  }
  await setRole(id, role);
  await deleteUserSessions(id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

/** Gives a user a new temporary password, shown once to the admin who asked for it. */
export async function userResetAction(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id)) return { error: "bad" };
  const target = await findUserById(id);
  if (!target) return { error: "bad" };
  const password = temporaryPassword();
  if (passwordProblem(password, true)) return { error: "bad" };
  await setPassword(id, password);
  await deleteUserSessions(id);
  return { ok: password };
}

export async function userDeleteAction(form: FormData): Promise<void> {
  const me = await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id) || id === me.id) return;
  const target = await findUserById(id);
  if (!target || target.role === "admin") return;
  await deleteUser(id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export type TwoStepState = FormState & { setup?: { secret: string; uri: string; size: number; path: string } };

/** Starts the set-up after a password check, and shows the secret as a QR code. Nothing changes until the first code. */
export async function twoStepStartAction(_previous: TwoStepState, form: FormData): Promise<TwoStepState> {
  const me = await requireAdmin();
  if (me.twoStep) return { error: "bad" };
  if (!(await allow(PASSWORD_PER_ACCOUNT, String(me.id)))) return { error: "too_many" };
  const stored = await findUserByEmail(me.email);
  if (!stored || !(await verifyPassword(field(form, "current", 200), stored.passwordHash))) return { error: "current" };
  const secret = await prepareTwoStep(me.id);
  const uri = otpauthUri(secret, me.email);
  const { size, data } = encode(uri, { border: 2 });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return { setup: { secret, uri, size, path } };
}

/** The first code from the app turns two-step sign-in on and signs out every other device. */
export async function twoStepConfirmAction(_previous: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  if (me.twoStep) return { error: "bad" };
  if (!(await allow(CODE_PER_ACCOUNT, String(me.id)))) return { error: "too_many" };
  if (!(await confirmTwoStep(me.id, field(form, "code", 20)))) return { error: "code" };
  await deleteUserSessions(me.id, await currentToken());
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return { ok: "on" };
}

export async function twoStepOffAction(_previous: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  if (!(await allow(CODE_PER_ACCOUNT, String(me.id)))) return { error: "too_many" };
  if (!(await checkCode(me.id, field(form, "code", 20)))) return { error: "code" };
  await disableTwoStep(me.id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return { ok: "off" };
}

/** For someone who lost their phone: another admin takes the second step off their account. */
export async function userTwoStepOffAction(form: FormData): Promise<void> {
  const me = await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id) || id === me.id) return;
  await disableTwoStep(id);
  await deleteUserSessions(id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

/** The assistant on WhatsApp or Instagram: for every chat, or for one when the form carries its id. */
export async function whatsappBotAction(form: FormData): Promise<void> {
  await requireAdmin();
  const on = field(form, "on", 3) === "yes";
  const id = Number(field(form, "id", 20));
  if (id > 0 && Number.isInteger(id)) await setChatBot(id, on);
  else await setBotEnabled(on, field(form, "channel", 10) === "instagram" ? "instagram" : "whatsapp");
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export async function whatsappDoneAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id)) return;
  await setNeedsHuman(id, false);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export async function whatsappReplyAction(_previous: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = Number(field(form, "id", 20));
  const body = field(form, "body").trim();
  const chat = Number.isInteger(id) ? await chatById(id) : null;
  if (!chat || !body) return { error: "bad" };
  if (!windowOpen(chat)) return { error: "closed" };
  const result = await deliver(chat, body, "founder", me.id);
  if (!result.error) await setNeedsHuman(id, false);
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return result.error ? { error: result.error } : { ok: String(Date.now()) };
}

export async function whatsappDeleteAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id)) return;
  await deleteChat(id);
  revalidatePath("/[lang]/(admin)/admin", "layout");
}
