import { adminTitle } from "@/components/admin/title";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { UserRow } from "@/components/admin/UserRow";
import { avatarUrl } from "@/lib/auth/avatar";
import { currentUser, isAdmin } from "@/lib/auth/current";
import { listUsers } from "@/lib/auth/store";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("users");

export default async function UsersPage() {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].users;
  const me = await currentUser();
  if (!me) return null;
  const users = await listUsers();
  const admins = users.filter((user) => user.role === "admin").length;
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>{t.name}</th>
              <th>{t.contact}</th>
              <th>{t.role}</th>
              <th>{t.joined}</th>
              <th>{t.lastLogin}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <UserRow key={user.id} user={user} avatar={avatarUrl(user)} me={me.id} lang={lang} admins={admins} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">{t.note}</p>
    </>
  );
}
