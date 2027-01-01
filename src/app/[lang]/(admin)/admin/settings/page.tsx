import { adminTitle } from "@/components/admin/title";
import { PasswordForm, ProfileForm } from "@/components/account/AuthForms";
import { accountText } from "@/components/account/text";
import { Card } from "@/components/admin/Card";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { TwoStep } from "@/components/admin/TwoStep";
import { avatarUrl } from "@/lib/auth/avatar";
import { currentToken, currentUser, isAdmin } from "@/lib/auth/current";
import { Devices } from "@/components/admin/Devices";
import { MIN_ADMIN_PASSWORD } from "@/lib/auth/password";
import { listSessions } from "@/lib/auth/store";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("settings");

export default async function SettingsPage() {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].settings;
  const a = accountText[lang].account;
  const user = await currentUser();
  if (!user) return null;
  const devices = await listSessions(user.id, await currentToken());
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <div className="settings-grid">
        <Card title={a.profile} sub={user.email}>
          <ProfileForm user={user} avatar={avatarUrl(user)} avatarIsDefault={!user.avatarAt} />
        </Card>
        <div className="settings-stack">
          <Card title={a.security}>
            <PasswordForm minLength={MIN_ADMIN_PASSWORD} />
          </Card>
          <Card title={t.twoStep.title}>
            <TwoStep on={user.twoStep} lang={lang} />
          </Card>
          <Card title={t.devices.title} sub={t.devices.lead}>
            <Devices devices={devices} lang={lang} />
          </Card>
        </div>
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
