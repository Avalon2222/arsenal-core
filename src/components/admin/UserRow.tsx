"use client";

import { useActionState } from "react";
import { userDeleteAction, userResetAction, userRoleAction, userTwoStepOffAction } from "@/lib/auth/admin-actions";
import type { FormState } from "@/lib/auth/actions";
import type { User } from "@/lib/auth/store";
import { formatDateTime } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { Avatar } from "../Avatar";
import { adminText } from "./text";

export function UserRow({ user, avatar, me, lang, admins }: { user: User; avatar: string | null; me: number; lang: Lang; admins: number }) {
  const t = adminText[lang].users;
  const [reset, resetAction, resetting] = useActionState(userResetAction, {} as FormState);
  const self = user.id === me;
  const lastAdmin = user.role === "admin" && admins <= 1;
  return (
    <tr>
      <td>
        <div className="user-cell">
          <Avatar name={user.name} src={avatar} size={36} />
          <div>
            {user.name}
            {self ? <small> ({t.you})</small> : null}
            {user.company || user.city ? <small className="user-sub">{[user.company, user.city].filter(Boolean).join(" · ")}</small> : null}
          </div>
        </div>
      </td>
      <td>
        {user.email}
        {user.phone ? <small className="user-sub">{user.phone}</small> : null}
      </td>
      <td>
        <span className={`pill${user.role === "admin" ? " pill-new" : ""}`}>{user.role === "admin" ? t.admin : t.member}</span>
        {user.twoStep ? <small className="user-sub">{t.twoStep}</small> : null}
      </td>
      <td>
        <small>{formatDateTime(user.createdAt, lang, "date")}</small>
      </td>
      <td>
        <small>{user.lastLoginAt ? formatDateTime(user.lastLoginAt, lang) : t.never}</small>
      </td>
      <td>
        <div className="row-actions">
          {!self && !lastAdmin ? (
            <form action={userRoleAction}>
              <input type="hidden" name="id" value={user.id} />
              <input type="hidden" name="role" value={user.role === "admin" ? "member" : "admin"} />
              <button className="btn" type="submit">
                {user.role === "admin" ? t.makeMember : t.makeAdmin}
              </button>
            </form>
          ) : null}
          <form action={resetAction}>
            <input type="hidden" name="id" value={user.id} />
            <button className="btn" type="submit" disabled={resetting} aria-busy={resetting}>
              {t.reset}
            </button>
          </form>
          {!self && user.twoStep ? (
            <form
              action={userTwoStepOffAction}
              onSubmit={(event) => {
                if (!window.confirm(t.twoStepConfirm)) event.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={user.id} />
              <button className="btn" type="submit">
                {t.twoStepOff}
              </button>
            </form>
          ) : null}
          {!self && user.role !== "admin" ? (
            <form
              action={userDeleteAction}
              onSubmit={(event) => {
                if (!window.confirm(t.confirm)) event.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={user.id} />
              <button className="btn btn-danger" type="submit">
                {t.delete}
              </button>
            </form>
          ) : null}
        </div>
        {reset.ok ? (
          <p className="temp-pass">
            {t.resetDone} <code>{reset.ok}</code>
          </p>
        ) : null}
      </td>
    </tr>
  );
}
