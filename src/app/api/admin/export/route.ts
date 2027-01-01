import { adminText } from "@/components/admin/text";
import { rangeFromSearch } from "@/components/admin/range";
import { jakartaDay, worthOf } from "@/lib/analytics/board";
import { toCsv } from "@/lib/analytics/csv";
import { listVisits } from "@/lib/analytics/people";
import { listBriefs } from "@/lib/analytics/queries";
import { isAdmin } from "@/lib/auth/current";
import { listUsers } from "@/lib/auth/store";
import { isLang } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stamp = (value: string | null) => (value ? new Date(Date.parse(value) + 7 * 3600_000).toISOString().slice(0, 16).replace("T", " ") : "");

/** The clients, or the visits of a period, as a spreadsheet. Admins only; times are Jakarta time. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const params = new URL(request.url).searchParams;
  const what = params.get("what");
  const lang = isLang(params.get("lang")) ? (params.get("lang") as "en" | "id") : "en";
  const t = adminText[lang];
  const c = t.csv;
  let csv: string;
  if (what === "clients") {
    const [briefs, users] = await Promise.all([listBriefs({ limit: 5000 }), listUsers()]);
    const owner = new Map(users.map((user) => [user.id, user.name]));
    csv = toCsv(
      [c.code, c.at, c.name, c.business, c.reach, c.status, c.owner, c.value, c.paid, c.currency, c.stage, c.followAt, c.dueAt, c.wonAt, c.source, c.services, c.details, c.notes],
      briefs.map((brief) => [
        brief.code,
        stamp(brief.at),
        brief.name,
        brief.business,
        brief.reach,
        t.briefs.status[brief.status],
        (brief.ownerId && owner.get(brief.ownerId)) || "",
        worthOf(brief),
        brief.paid,
        brief.currency,
        brief.status === "won" ? t.projects.stages[brief.stage] : "",
        brief.followAt,
        brief.dueAt,
        stamp(brief.wonAt),
        brief.source,
        brief.services.join(", "),
        brief.details,
        brief.notes,
      ]),
    );
  } else if (what === "visits") {
    const visits = await listVisits(rangeFromSearch(Object.fromEntries(params)), 5000);
    csv = toCsv(
      [c.at, c.source, c.campaign, c.country, c.city, c.device, c.browser, c.system, c.entry, c.pages, c.seconds, c.scroll, c.demos, c.asked, c.contact, c.sent],
      visits.map((visit) => [stamp(visit.at), visit.source, visit.campaign, visit.country, visit.city, t.devices[visit.device as keyof typeof t.devices] ?? visit.device, visit.browser, visit.os, visit.entry, visit.views, visit.seconds, visit.scroll, visit.demos, visit.asked, visit.contact ? 1 : 0, visit.sent ? 1 : 0]),
    );
  } else return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="adfa-stones-${what}-${jakartaDay()}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
