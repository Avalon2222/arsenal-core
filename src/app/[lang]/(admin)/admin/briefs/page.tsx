import type { Metadata } from "next";
import Link from "next/link";
import { BriefRow } from "@/components/admin/BriefRow";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { formatIdr } from "@/content/pricing";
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
  // What the listed briefs add up to at the published one-off prices, open ones and won ones apart.
  const sum = (keep: (status: string) => boolean) => briefs.filter((brief) => brief.estimate && keep(brief.status)).reduce((total, brief) => total + (brief.estimate?.once ?? 0), 0);
  const openTotal = sum((status) => status === "new" || status === "contacted" || status === "quoted");
  const wonTotal = sum((status) => status === "won");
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
      {openTotal || wonTotal ? (
        <p className="briefs-pipeline">
          {openTotal ? (
            <span>
              {t.open}: <b>{formatIdr(openTotal, lang)}</b>
            </span>
          ) : null}
          {wonTotal ? (
            <span>
              {t.wonTotal}: <b>{formatIdr(wonTotal, lang)}</b>
            </span>
          ) : null}
          <small>{t.estimateHint}</small>
        </p>
      ) : null}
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
