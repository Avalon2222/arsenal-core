import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/components/admin/Shell";
import { adminText } from "@/components/admin/text";
import { Icon } from "@/components/Icon";
import { briefCounts } from "@/lib/analytics/queries";
import { pruneSometimes } from "@/lib/analytics/retention";
import { avatarUrl } from "@/lib/auth/avatar";
import { currentUser } from "@/lib/auth/current";
import { hasDatabase } from "@/lib/db";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { waitingCount } from "@/lib/whatsapp/store";
import "@/components/admin/admin.css";

/** Rendered per request: it depends on the signed-in user. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Only admins pass. Visitors are sent to the sign-in page, members get a short refusal. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  const t = adminText[lang];
  if (!hasDatabase()) {
    return (
      <main className="dash-blocked">
        <p className="eyebrow">{t.brand}</p>
        <h1>{t.errors.unavailable}</h1>
      </main>
    );
  }
  const user = await currentUser();
  if (!user) redirect(localize(lang, `/login?next=${encodeURIComponent(localize(lang, "/admin"))}`));
  if (user.role !== "admin") {
    return (
      <main className="dash-blocked">
        <p className="eyebrow">{t.brand}</p>
        <h1>{t.errors.forbidden}</h1>
        <p>{user.email}</p>
        <Link className="btn" href={localize(lang, "/account")}>
          {lang === "id" ? "Ke akun saya" : "Go to my account"}
          <Icon name="arrow" className="ic-move" />
        </Link>
      </main>
    );
  }
  void pruneSometimes().catch(() => undefined);
  const [counts, whatsapp, instagram] = await Promise.all([briefCounts().catch(() => null), waitingCount("whatsapp").catch(() => 0), waitingCount("instagram").catch(() => 0)]);
  return (
    <Shell lang={lang} user={{ name: user.name, avatar: avatarUrl(user) }} badges={{ briefs: counts?.new || 0, whatsapp, instagram }}>
      {children}
    </Shell>
  );
}
