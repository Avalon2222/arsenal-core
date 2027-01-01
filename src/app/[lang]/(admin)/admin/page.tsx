import { adminTitle } from "@/components/admin/title";
import Link from "next/link";
import { Card } from "@/components/admin/Card";
import { BarList } from "@/components/admin/charts/BarList";
import { Funnel } from "@/components/admin/charts/Funnel";
import { StatTile } from "@/components/admin/charts/StatTile";
import { Traffic } from "@/components/admin/charts/Traffic";
import { demoName } from "@/components/admin/demo";
import { PageHead } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch, rangeQuery } from "@/components/admin/range";
import { adminText } from "@/components/admin/text";
import { NewsFeed, PipelineList, Tasks, Today } from "@/components/admin/Today";
import { pipelineOf, tasksFor } from "@/lib/analytics/board";
import { monthTarget } from "@/lib/analytics/clients";
import { idleVisits, news } from "@/lib/analytics/people";
import { funnel, hasBefore, listBriefs, live, series, topEvents, topSources, totals } from "@/lib/analytics/queries";
import { rangeFor } from "@/lib/analytics/range";
import { currentUser, isAdmin } from "@/lib/auth/current";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { botEnabled, isWaiting, listChats } from "@/lib/whatsapp/store";

export const generateMetadata = adminTitle("overview");

export default async function OverviewPage({ searchParams }: PageProps<"/[lang]/admin">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang];
  const range = rangeFromSearch(await searchParams);
  const today = rangeFor("today", new Date(), true);
  const [me, todaySums, todaySource, todayDemo, sums, points, before, comparable, idle, sources, demos, stages, now, briefs, target, chats, whatsappBot, instagramBot, feed] = await Promise.all([
    currentUser(),
    totals(today),
    topSources(today, 1),
    topEvents(today, "demo_click", 1),
    totals(range),
    series(range),
    series({ from: range.prevFrom, to: range.from, unit: range.unit, real: range.real }),
    hasBefore(range),
    range.real ? idleVisits(range) : 0,
    topSources(range, 6),
    topEvents(range, "demo_click", 6),
    funnel(range),
    live(),
    listBriefs({ limit: 1000 }),
    monthTarget(),
    listChats(200),
    botEnabled("whatsapp"),
    botEnabled("instagram"),
    news(11),
  ]);
  const to = (path: string) => localize(lang, path);
  const moment = new Date(Date.now() + 7 * 3600_000).toISOString();
  const elapsed = points.filter((point) => point.t <= moment).length;
  const spark = (key: "visits" | "pageviews" | "briefs" | "chats") => points.slice(0, elapsed).map((point) => point[key]);
  const n = (value: number) => formatNumber(value, lang, true);
  const waiting = chats.filter((chat) => isWaiting(chat, chat.channel === "instagram" ? instagramBot : whatsappBot));
  const tile = { lang, vs: range.key === "today" ? t.vsToday : t.vs, none: t.noBefore };
  const more = `${to("/admin/visitors")}${rangeQuery(range)}`;
  return (
    <>
      <PageHead title={t.nav.overview}>
        <span className={`live${now.visitors ? "" : " is-quiet"}`}>
          <i aria-hidden="true" /> {now.visitors ? t.live(now.visitors) : t.nobody}
        </span>
      </PageHead>

      <Today lang={lang} name={me?.name ?? ""} now={todaySums.now} before={todaySums.before} source={todaySource[0]} demo={todayDemo[0] && demoName(todayDemo[0].label)} deals={briefs} target={target} />

      <div className="grid grid-duo">
        <Card title={t.tasks.title}>
          <Tasks lang={lang} tasks={tasksFor(briefs)} chats={waiting} />
        </Card>
        <Card title={t.news.title} sub={t.news.sub}>
          <NewsFeed lang={lang} items={feed} />
        </Card>
      </div>

      <div className="section-bar">
        <h2>{t.cards.numbers}</h2>
        <RangePicker range={range} lang={lang} path={to("/admin")} />
      </div>
      <div className="kpis">
        <StatTile {...tile} label={t.tiles.visits} value={sums.now.visits} before={comparable ? sums.before.visits : 0} display={n(sums.now.visits)} trend={spark("visits")} />
        <StatTile {...tile} label={t.tiles.pageviews} value={sums.now.pageviews} before={comparable ? sums.before.pageviews : 0} display={n(sums.now.pageviews)} trend={spark("pageviews")} />
        <StatTile {...tile} label={t.tiles.briefs} value={sums.now.briefs} before={comparable ? sums.before.briefs : 0} display={n(sums.now.briefs)} trend={spark("briefs")} />
        <StatTile {...tile} label={t.tiles.chats} value={sums.now.chats} before={comparable ? sums.before.chats : 0} display={n(sums.now.chats)} trend={spark("chats")} />
        <StatTile {...tile} label={t.tiles.duration} value={sums.now.avgDuration} before={comparable ? sums.before.avgDuration : 0} display={formatDuration(sums.now.avgDuration, lang)} />
        <StatTile {...tile} label={t.tiles.bounce} value={sums.now.bounceRate} before={comparable ? sums.before.bounceRate : 0} display={formatPercent(sums.now.bounceRate, lang)} upIsGood={false} />
      </div>

      <div className="grid">
        <Card title={t.cards.traffic} span={2} action={idle ? <span className="card-note" title={t.filter.hint}>{t.filter.hidden(n(idle))}</span> : null}>
          <Traffic points={points} before={comparable ? before : []} elapsed={elapsed} unit={range.unit} lang={lang} />
        </Card>
        <Card title={t.cards.funnel} sub={t.cards.funnelSub}>
          <Funnel data={stages} lang={lang} labels={t.funnel} empty={t.noData} />
        </Card>
        <Card title={t.cards.pipeline} sub={t.cards.pipelineSub} action={<Link href={to("/admin/briefs")}>{t.seeAll}</Link>}>
          <PipelineList lang={lang} pipeline={pipelineOf(briefs)} />
        </Card>
        <Card title={t.cards.sources} action={<Link href={more}>{t.seeAll}</Link>}>
          <BarList entries={sources} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.demos} sub={t.cards.demosSub} action={<Link href={more}>{t.seeAll}</Link>}>
          <BarList entries={demos} lang={lang} unit={t.columns.clicks} empty={t.noData} label={(entry) => demoName(entry.label)} />
        </Card>
      </div>
    </>
  );
}
