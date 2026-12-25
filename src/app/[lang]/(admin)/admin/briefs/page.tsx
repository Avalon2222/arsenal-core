import type { Metadata } from "next";
import Link from "next/link";
import { BriefRow } from "@/components/admin/BriefRow";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { briefCounts, isBriefStatus, listBriefs } from "@/lib/analytics/queries";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Briefs" };

export default async function BriefsPage({ searchParams }: PageProps<"/[lang]/admin/briefs">) {
  const lang = await getLang();
  const t = adminText[lang].briefs;
  const params = await searchParams;
  const status = isBriefStatus(params.status) ? params.status : "all";
  const [briefs, counts] = await Promise.all([listBriefs({ status }), briefCounts()]);
  const path = localize(lang, "/admin/briefs");
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <nav className="chips-row" aria-label="Status">
        {(["all", "new", "contacted", "quoted", "won", "lost"] as const).map((key) => (
          <Link key={key} href={key === "all" ? path : `${path}?status=${key}`} aria-current={key === status ? "true" : undefined}>
            {t.status[key]} <b>{counts[key]}</b>
          </Link>
        ))}
      </nav>
      {briefs.length ? (
        <div className="briefs-list">
          {briefs.map((brief, index) => (
            <BriefRow key={brief.id} brief={brief} lang={lang} open={index === 0 && status === "new"} />
          ))}
        </div>
      ) : (
        <p className="card-empty">{counts.all ? t.none : adminText[lang].empty}</p>
      )}
    </>
  );
}
