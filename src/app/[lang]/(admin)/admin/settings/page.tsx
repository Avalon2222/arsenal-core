import type { Metadata } from "next";
import { NameForm, PasswordForm } from "@/components/account/AuthForms";
import { accountText } from "@/components/account/text";
import { Card } from "@/components/admin/Card";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { currentUser } from "@/lib/auth/current";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const lang = await getLang();
  const t = adminText[lang].settings;
  const a = accountText[lang].account;
  const user = await currentUser();
  if (!user) return null;
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <div className="settings-grid">
        <Card title={a.profile} sub={user.email}>
          <NameForm name={user.name} />
        </Card>
        <Card title={a.security}>
          <PasswordForm />
        </Card>
        <Card title={t.about} span={2}>
          <ul className="about-list">
            {t.aboutText.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
