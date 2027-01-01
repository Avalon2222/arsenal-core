import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/admin/Card";
import { BarList } from "@/components/admin/charts/BarList";
import { Funnel } from "@/components/admin/charts/Funnel";
import { Heatmap } from "@/components/admin/charts/Heatmap";
import { Segmented } from "@/components/admin/charts/Segmented";
import { StatTile } from "@/components/admin/charts/StatTile";
import { TimeSeries } from "@/components/admin/charts/TimeSeries";
import { PageHead } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch } from "@/components/admin/range";
import { chatName } from "@/components/admin/Inbox";
import { adminText } from "@/components/admin/text";
import { Icon } from "@/components/Icon";
import { byColumn, funnel, heatmap, listBriefs, live, recentQuestions, series, topCountries, topEvents, topPages, topSources, totals } from "@/lib/analytics/queries";
import { isAdmin } from "@/lib/auth/current";
import { countryName, flagOf, formatDuration, formatNumber, formatPercent, timeAgo } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { listChats } from "@/lib/whatsapp/store";

export const metadata: Metadata = { title: "Dashboard" };

export default async function OverviewPage({ searchParams }: PageProps<"/[lang]/admin">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang];
  const range = rangeFromSearch(await searchParams);
  const [sums, points, pages, sources, countries, devices, grid, demos, searches, stages, now, briefs, questions, chats] = await Promise.all([
    totals(range),
    series(range),
    topPages(range, 7),
    topSources(range, 7),
    topCountries(range, 6),
    byColumn(range, "device", 3),
    heatmap(range),
    topEvents(range, "demo_click", 7),
    topEvents(range, "search", 7),
    funnel(range),
    live(),
    listBriefs({ limit: 5 }),
    recentQuestions(range, 6),
    listChats(5),
  ]);
  const to = (path: string) => localize(lang, path);
  const spark = (key: "visits" | "pageviews" | "briefs") => points.map((point) => point[key]);
  const n = (value: number) => formatNumber(value, lang, true);
  return (
    <>
      <PageHead title={t.nav.overview}>
        <div className="cta-row">
          <span className={`live${now.visitors ? "" : " is-quiet"}`}>
            <i aria-hidden="true" /> {now.visitors ? t.live(now.visitors) : t.nobody}
          </span>
          <RangePicker current={range.key} lang={lang} path={to("/admin")} />
        </div>
      </PageHead>

      <div className="tiles">
        <StatTile lead label={t.tiles.visits} value={sums.now.visits} before={sums.before.visits} display={n(sums.now.visits)} trend={spark("visits")} lang={lang} vs={t.vs} />
        <StatTile label={t.tiles.pageviews} value={sums.now.pageviews} before={sums.before.pageviews} display={n(sums.now.pageviews)} lang={lang} vs={t.vs} />
        <StatTile label={t.tiles.briefs} value={sums.now.briefs} before={sums.before.briefs} display={n(sums.now.briefs)} trend={spark("briefs")} lang={lang} vs={t.vs} />
        <StatTile label={t.tiles.chats} value={sums.now.chats} before={sums.before.chats} display={n(sums.now.chats)} lang={lang} vs={t.vs} />
        <StatTile label={t.tiles.duration} value={sums.now.avgDuration} before={sums.before.avgDuration} display={formatDuration(sums.now.avgDuration, lang)} lang={lang} vs={t.vs} />
        <StatTile label={t.tiles.bounce} value={sums.now.bounceRate} before={sums.before.bounceRate} display={formatPercent(sums.now.bounceRate, lang)} lang={lang} vs={t.vs} upIsGood={false} />
      </div>

      <div className="grid">
        <Card title={t.cards.traffic} sub={t.cards.trafficSub} span={2}>
          <TimeSeries points={points} unit={range.unit} lang={lang} labels={t.series} />
        </Card>
        <Card title={t.cards.funnel} sub={t.cards.funnelSub}>
          <Funnel data={stages} lang={lang} labels={t.funnel} empty={t.noData} />
        </Card>

        <Card title={t.cards.pages} action={<Link href={`${to("/admin/visitors")}?range=${range.key}`}>{t.seeAll}</Link>}>
          <BarList entries={pages} lang={lang} unit={t.columns.visits} empty={t.noData} extra={(entry) => `${formatNumber(entry.extra ?? 0, lang)} ${t.columns.views}`} />
        </Card>
        <Card title={t.cards.sources}>
          <BarList entries={sources} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.countries}>
          <BarList
            entries={countries}
            lang={lang}
            unit={t.columns.visits}
            empty={t.noData}
            label={(entry) => (
              <>
                {flagOf(entry.label)} {countryName(entry.label, lang)}
              </>
            )}
          />
        </Card>

        <Card title={t.cards.devices}>
          <Segmented entries={devices} lang={lang} names={t.devices} empty={t.noData} />
        </Card>
        <Card title={t.cards.hours} sub={t.cards.hoursSub} span={2}>
          <Heatmap grid={grid} lang={lang} weekdays={t.weekdays} empty={t.noData} />
        </Card>

        <Card title={t.cards.demos} sub={t.cards.demosSub}>
          <BarList entries={demos} lang={lang} unit={t.columns.clicks} empty={t.noData} label={(entry) => <>{entry.label}.adfastones.com</>} extra={(entry) => `${formatNumber(entry.extra ?? 0, lang)} ${t.columns.people}`} />
        </Card>
        <Card title={t.cards.searches} sub={t.cards.searchesSub}>
          <BarList entries={searches} lang={lang} unit={t.columns.clicks} empty={t.noData} label={(entry) => <>“{entry.label}”</>} />
        </Card>
        <Card title={t.cards.recentChat} action={<Link href={`${to("/admin/chat")}?range=${range.key}`}>{t.seeAll}</Link>}>
          {questions.length ? (
            <ul className="feed">
              {questions.map((item, index) => (
                <li key={`${item.at}-${index}`}>
                  <div className="feed-top">
                    <b>{item.question}</b>
                    <time dateTime={item.at}>{timeAgo(item.at, lang)}</time>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card-empty">{t.noData}</p>
          )}
        </Card>

        <Card title={t.cards.recentBriefs} span={2} action={<Link href={to("/admin/briefs")}>{t.seeAll}</Link>}>
          {briefs.length ? (
            <ul className="feed">
              {briefs.map((brief) => (
                <li key={brief.id}>
                  <Link href={`${to("/admin/briefs")}#brief-${brief.id}`}>
                    <div className="feed-top">
                      <b>
                        {brief.name}
                        {brief.business ? ` · ${brief.business}` : ""}
                      </b>
                      <span>
                        <span className={`pill pill-${brief.status}`}>{t.briefs.status[brief.status]}</span> <time dateTime={brief.at}>{timeAgo(brief.at, lang)}</time>
                      </span>
                    </div>
                    <p>{brief.details}</p>
                    <small>
                      {brief.services.join(", ") || "-"}
                      {brief.source ? ` · ${brief.source}` : ""}
                    </small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card-empty">{t.empty}</p>
          )}
        </Card>
        <Card title={t.cards.recentMessages}>
          {chats.length ? (
            <ul className="feed">
              {chats.map((chat) => (
                <li key={chat.id}>
                  <Link href={`${to(`/admin/${chat.channel}`)}?chat=${chat.id}`}>
                    <div className="feed-top">
                      <b>
                        <Icon name={chat.channel} className="feed-channel" />
                        {chatName(chat)}
                      </b>
                      <time dateTime={chat.lastAt}>{timeAgo(chat.lastAt, lang)}</time>
                    </div>
                    <p>
                      {chat.lastAuthor && chat.lastAuthor !== "customer" ? `${t.whatsapp.author[chat.lastAuthor]}: ` : ""}
                      {chat.lastBody}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card-empty">{t.whatsapp.none}</p>
          )}
        </Card>
      </div>
    </>
  );
}
