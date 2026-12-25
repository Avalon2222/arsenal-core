"use server";

import { revalidatePath } from "next/cache";
import { deleteBrief, isBriefStatus, updateBrief } from "@/lib/analytics/queries";
import { currentUser } from "./current";
import { passwordProblem, temporaryPassword } from "./password";
import { countAdmins, deleteUser, deleteUserSessions, findUserById, setPassword, setRole } from "./store";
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

export async function briefStatusAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
  const status = field(form, "status", 20);
  if (!Number.isInteger(id) || !isBriefStatus(status)) return;
  await updateBrief(id, { status });
  revalidatePath("/[lang]/(admin)/admin", "layout");
}

export async function briefNotesAction(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
  if (!Number.isInteger(id)) return { error: "bad" };
  await updateBrief(id, { notes: field(form, "notes") });
  revalidatePath("/[lang]/(admin)/admin", "layout");
  return { ok: "saved" };
}

export async function briefDeleteAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(field(form, "id", 20));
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
  if (passwordProblem(password)) return { error: "bad" };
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
