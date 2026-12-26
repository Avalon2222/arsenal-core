import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/AuthForms";
import { accountText } from "@/components/account/text";
import { PageHero } from "@/components/PageHero";
import { safeNext } from "@/lib/auth/actions";
import { currentUser } from "@/lib/auth/current";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

/** Rendered per request: it depends on the signed-in user. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: accountText[lang].login.title, robots: { index: false, follow: false } };
}

export default async function LoginPage({ searchParams }: PageProps<"/[lang]/login">) {
  const lang = await getLang();
  const t = accountText[lang].login;
  const params = await searchParams;
  const next = await safeNext(typeof params.next === "string" ? params.next : "", "");
  const user = await currentUser();
  if (user) redirect(next || localize(lang, user.role === "admin" ? "/admin" : "/account"));
  return (
    <>
      <PageHero
        crumbs={[{ label: t.title }]}
        eyebrow={t.title}
        title={
          <>
            {t.h1} <em>{t.h1em}</em>
          </>
        }
        lead={t.lead}
      />
      <section className="section section-tight">
        <div className="wrap auth-wrap">
          <div className="brief auth-card">
            {params.deleted === "1" ? (
              <p className="status auth-deleted" role="status">
                {t.deleted}
              </p>
            ) : null}
            <LoginForm next={next} />
          </div>
        </div>
      </section>
    </>
  );
}
