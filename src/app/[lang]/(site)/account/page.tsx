import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { redirect } from "next/navigation";
import { ConsentForm, DeleteAccountForm, LogoutButton, PasswordForm, ProfileForm } from "@/components/account/AuthForms";
import { accountText } from "@/components/account/text";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { LEGAL_VERSION } from "@/content/legal";
import { quoteTotals, selectionTitle } from "@/content/pricing";
import { briefsForUser } from "@/lib/analytics/queries";
import { avatarUrl } from "@/lib/auth/avatar";
import { currentUser } from "@/lib/auth/current";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

/** Rendered per request: it depends on the signed-in user. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: accountText[lang].account.title, robots: { index: false, follow: false } };
}

export default async function AccountPage() {
  const lang = await getLang();
  const t = accountText[lang].account;
  const user = await currentUser();
  if (!user) redirect(localize(lang, `/login?next=${encodeURIComponent(localize(lang, "/account"))}`));
  const briefs = await briefsForUser(user.id).catch(() => []);
  const avatar = avatarUrl(user);
  const dateOf = (value: string) => new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long" }).format(new Date(value));
  return (
    <>
      <AutoRefresh every={60_000} />
      <PageHero
        crumbs={[{ label: t.title }]}
        eyebrow={t.title}
        title={
          <>
            {t.h1} <em>{user.name}.</em>
          </>
        }
        lead={t.lead}
      >
        <div className="cta-row account-hero-row">
          <Avatar name={user.name} src={avatar} size={64} className="account-hero-avatar" />
          {user.role === "admin" ? (
            <Link className="btn btn-primary" href={localize(lang, "/admin")}>
              {t.dashboard}
              <Icon name="arrow" className="ic-move" />
            </Link>
          ) : null}
          <LogoutButton className="btn" />
        </div>
      </PageHero>
      <section className="section section-tight">
        <div className="wrap account-grid">
          <div className="brief">
            <h3 className="brief-title">{t.briefs}</h3>
            {briefs.length ? (
              <ul className="account-briefs">
                {briefs.map((brief) => (
                  <li key={brief.id}>
                    <div>
                      <b>{brief.business || brief.name}</b>
                      <span>{dateOf(brief.at)}</span>
                    </div>
                    <p>{brief.details}</p>
                    <small>
                      {brief.code} · {brief.selection ? selectionTitle(brief.selection, lang) : brief.services.join(", ") || "-"}
                      {brief.files.length ? ` · ${brief.files.length} ${lang === "id" ? "file" : brief.files.length === 1 ? "file" : "files"}` : ""}
                      {brief.estimate ? ` · ${quoteTotals(brief.estimate, lang)}` : ""} · {t.status}: <em>{accountText[lang].status[brief.status]}</em>
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p>{t.noBriefs}</p>
                <div className="brief-actions">
                  <Link className="btn" href={localize(lang, "/brief")}>
                    {t.sendOne}
                    <Icon name="arrow" className="ic-move" />
                  </Link>
                </div>
              </>
            )}
          </div>
          <div>
            {user.role === "member" && user.consentVersion !== LEGAL_VERSION ? (
              <div className="aside-card">
                <h3>{accountText[lang].consent.title}</h3>
                <p className="account-meta">{accountText[lang].consent.lead}</p>
                <ConsentForm />
              </div>
            ) : null}
            <div className="aside-card">
              <h3>{t.profile}</h3>
              <p className="account-meta">
                {user.email}
                <br />
                {t.memberSince} {dateOf(user.createdAt)}
                {user.role === "admin" ? (
                  <>
                    <br />
                    {t.admin}
                  </>
                ) : null}
              </p>
              <ProfileForm user={user} avatar={avatar} avatarIsDefault={!user.avatarAt} />
            </div>
            <div className="aside-card">
              <h3>{t.security}</h3>
              <PasswordForm />
            </div>
            {user.role === "member" ? (
              <div className="aside-card">
                <DeleteAccountForm />
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
