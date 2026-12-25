"use client";

import { useActionState } from "react";
import { userDeleteAction, userResetAction, userRoleAction } from "@/lib/auth/admin-actions";
import type { FormState } from "@/lib/auth/actions";
import type { User } from "@/lib/auth/store";
import { formatDateTime } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { adminText } from "./text";

export function UserRow({ user, me, lang, admins }: { user: User; me: number; lang: Lang; admins: number }) {
  const t = adminText[lang].users;
  const [reset, resetAction, resetting] = useActionState(userResetAction, {} as FormState);
  const self = user.id === me;
  const lastAdmin = user.role === "admin" && admins <= 1;
  return (
    <tr>
      <td>
        {user.name}
        {self ? <small> ({t.you})</small> : null}
      </td>
      <td>{user.email}</td>
      <td>
        <span className={`pill${user.role === "admin" ? " pill-new" : ""}`}>{user.role === "admin" ? t.admin : t.member}</span>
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
            <button className="btn" type="submit" disabled={resetting}>
              {t.reset}
            </button>
          </form>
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
