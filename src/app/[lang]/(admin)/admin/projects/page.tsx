import { adminTitle } from "@/components/admin/title";
import { PageHead } from "@/components/admin/PageHead";
import { Projects } from "@/components/admin/Projects";
import { adminText } from "@/components/admin/text";
import { briefLog } from "@/lib/analytics/clients";
import { listBriefs } from "@/lib/analytics/queries";
import { currentUser, isAdmin } from "@/lib/auth/current";
import { founders } from "@/lib/auth/founders";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("projects");

export default async function ProjectsPage() {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].projects;
  const [briefs, log, owners, me] = await Promise.all([listBriefs({ status: "won", limit: 1000 }), briefLog(2000), founders(), currentUser()]);
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <Projects stored={briefs} log={log} owners={owners} me={me?.name ?? ""} lang={lang} />
    </>
  );
}
