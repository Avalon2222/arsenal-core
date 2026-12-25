import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/AuthForms";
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
  return { title: accountText[lang].register.title, robots: { index: false, follow: false } };
}

export default async function RegisterPage({ searchParams }: PageProps<"/[lang]/register">) {
  const lang = await getLang();
  const t = accountText[lang].register;
  const params = await searchParams;
  const next = await safeNext(typeof params.next === "string" ? params.next : "", "");
  if (await currentUser()) redirect(next || localize(lang, "/account"));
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
            <RegisterForm next={next} />
          </div>
        </div>
      </section>
    </>
  );
}
