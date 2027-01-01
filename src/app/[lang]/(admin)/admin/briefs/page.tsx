import { adminTitle } from "@/components/admin/title";
import { Clients } from "@/components/admin/Clients";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { briefLog } from "@/lib/analytics/clients";
import { listBriefs } from "@/lib/analytics/queries";
import { currentUser, isAdmin } from "@/lib/auth/current";
import { founders } from "@/lib/auth/founders";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("briefs");

export default async function ClientsPage({ searchParams }: PageProps<"/[lang]/admin/briefs">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].briefs;
  const params = await searchParams;
  const [briefs, log, owners, me] = await Promise.all([listBriefs({ limit: 1000 }), briefLog(2000), founders(), currentUser()]);
  const text = (key: string) => (typeof params[key] === "string" ? params[key].slice(0, 160) : "");
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <Clients key={text("add") + text("name") + text("reach")} stored={briefs} log={log} owners={owners} me={me?.name ?? ""} lang={lang} list={params.view === "list"} adding={params.add === "1"} prefill={{ name: text("name"), reach: text("reach"), source: text("source") }} />
    </>
  );
}
