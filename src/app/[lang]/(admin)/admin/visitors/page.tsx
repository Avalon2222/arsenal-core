import { adminTitle } from "@/components/admin/title";
import Link from "next/link";
import { Card } from "@/components/admin/Card";
import { BarList } from "@/components/admin/charts/BarList";
import { Heatmap } from "@/components/admin/charts/Heatmap";
import { Segmented } from "@/components/admin/charts/Segmented";
import { Traffic } from "@/components/admin/charts/Traffic";
import { demoName, offerName } from "@/components/admin/demo";
import { LinkWait } from "@/components/admin/LinkWait";
import { PageHead } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch, rangeQuery } from "@/components/admin/range";
import { adminText } from "@/components/admin/text";
import { VisitList } from "@/components/admin/VisitList";
import { WorldMap } from "@/components/admin/WorldMap";
import { Icon } from "@/components/Icon";
import { idleVisits, listVisits, liveCountries, regions } from "@/lib/analytics/people";
import { byColumn, hasBefore, heatmap, live, series, topCampaigns, topEvents, topPages, topReferrers, topSources } from "@/lib/analytics/queries";
import type { Range } from "@/lib/analytics/range";
import { isAdmin } from "@/lib/auth/current";
import { countryName, flagOf, formatDuration, formatNumber } from "@/lib/format";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("visitors");

const VIEWS = ["overview", "people", "places"] as const;
type View = (typeof VIEWS)[number];

export default async function VisitorsPage({ searchParams }: PageProps<"/[lang]/admin/visitors">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang];
  const params = await searchParams;
  const range = rangeFromSearch(params);
  const view: View = VIEWS.find((name) => name === params.view) ?? "overview";
  const path = localize(lang, "/admin/visitors");
  const viewParam = (name: View) => (name === "overview" ? undefined : name);
  const now = await live();
  return (
    <>
      <PageHead title={t.nav.visitors}>
        <span className={`live${now.visitors ? "" : " is-quiet"}`}>
          <i aria-hidden="true" /> {now.visitors ? t.live(now.visitors) : t.nobody}
        </span>
        <a className="btn btn-sm" href={`/api/admin/export${rangeQuery(range, { what: "visits", lang })}`} download title={t.exportCsv}>
          <Icon name="download" />
          CSV
        </a>
      </PageHead>
      <div className="section-bar section-tabs">
        <nav className="subtabs" aria-label={t.nav.visitors}>
          {VIEWS.map((name) => (
            <Link key={name} href={`${path}${rangeQuery(range, { view: viewParam(name) })}`} aria-current={name === view ? "page" : undefined} scroll={false}>
              {t.tabs[name]}
              <LinkWait />
            </Link>
          ))}
        </nav>
        <RangePicker range={range} lang={lang} path={path} extra={{ view: viewParam(view) }} />
      </div>
      {view === "people" ? <VisitList visits={await listVisits(range)} lang={lang} /> : view === "places" ? <Places range={range} lang={lang} /> : <Numbers range={range} lang={lang} />}
    </>
  );
}

async function Numbers({ range, lang }: { range: Range; lang: Lang }) {
  const t = adminText[lang];
  const [points, before, comparable, idle, pages, sources, referrers, campaigns, devices, browsers, systems, langs, grid, cta, demos, searches, outbound, services, switches] = await Promise.all([
    series(range),
    series({ from: range.prevFrom, to: range.from, unit: range.unit, real: range.real }),
    hasBefore(range),
    range.real ? idleVisits(range) : 0,
    topPages(range, 12),
    topSources(range, 10),
    topReferrers(range, 8),
    topCampaigns(range, 8),
    byColumn(range, "device", 3),
    byColumn(range, "browser", 6),
    byColumn(range, "os", 6),
    byColumn(range, "lang", 2),
    heatmap(range),
    topEvents(range, "cta", 8),
    topEvents(range, "demo_click", 12),
    topEvents(range, "search", 8),
    topEvents(range, "outbound", 8),
    topEvents(range, "service_click", 6),
    topEvents(range, "lang_switch", 2),
  ]);
  const moment = new Date(Date.now() + 7 * 3600_000).toISOString();
  const bars = { lang, empty: t.noData };
  return (
    <div className="grid">
      <Card title={t.cards.traffic} span={3} action={idle ? <span className="card-note" title={t.filter.hint}>{t.filter.hidden(formatNumber(idle, lang))}</span> : null}>
        <Traffic points={points} before={comparable ? before : []} elapsed={points.filter((point) => point.t <= moment).length} unit={range.unit} lang={lang} />
      </Card>
      <Card title={t.cards.pages} span={2}>
        <BarList {...bars} entries={pages} unit={t.columns.visits} extra={(entry) => `${formatNumber(entry.extra ?? 0, lang)} ${t.columns.views} · ${formatDuration(entry.extra2 ?? 0, lang)}`} />
      </Card>
      <Card title={t.cards.sources}>
        <BarList {...bars} entries={sources} unit={t.columns.visits} />
      </Card>
      <Card title={t.cards.hours} sub={t.cards.hoursSub} span={2}>
        <Heatmap grid={grid} lang={lang} weekdays={t.weekdays} empty={t.noData} />
      </Card>
      <Card title={t.cards.demos} sub={t.cards.demosSub}>
        <BarList {...bars} entries={demos} unit={t.columns.clicks} label={(entry) => demoName(entry.label)} />
      </Card>
      <Card title={t.cards.cta} sub={t.cards.ctaSub}>
        <BarList {...bars} entries={cta} unit={t.columns.clicks} label={(entry) => offerName(entry.label)} />
      </Card>
      <Card title={t.cards.searches} sub={t.cards.searchesSub}>
        <BarList {...bars} entries={searches} unit={t.columns.clicks} label={(entry) => <>“{entry.label}”</>} />
      </Card>
      <Card title={t.cards.services}>
        <BarList {...bars} entries={services} unit={t.columns.clicks} label={(entry) => offerName(entry.label)} />
      </Card>
      <Card title={t.cards.devices}>
        <Segmented entries={devices} lang={lang} names={t.devices} empty={t.noData} />
      </Card>
      <Card title={t.cards.browsers}>
        <BarList {...bars} entries={browsers} unit={t.columns.visits} />
      </Card>
      <Card title={t.cards.systems}>
        <BarList {...bars} entries={systems} unit={t.columns.visits} />
      </Card>
      <Card title={t.cards.languages}>
        <Segmented entries={langs} lang={lang} names={t.langs} empty={t.noData} />
        {switches.length ? (
          <p className="note">
            {t.cards.languageSwitch}: {switches.map((entry) => `${t.langs[entry.label as "en" | "id"] ?? entry.label} ${formatNumber(entry.value, lang)}`).join(" · ")}
          </p>
        ) : null}
      </Card>
      <Card title={t.cards.campaigns} sub={t.cards.campaignsSub}>
        <BarList {...bars} entries={campaigns} unit={t.columns.visits} />
      </Card>
      <Card title={t.cards.referrers}>
        <BarList {...bars} entries={referrers} unit={t.columns.visits} />
      </Card>
      <Card title={t.cards.outbound}>
        <BarList {...bars} entries={outbound} unit={t.columns.clicks} />
      </Card>
    </div>
  );
}

async function Places({ range, lang }: { range: Range; lang: Lang }) {
  const t = adminText[lang];
  const [list, here] = await Promise.all([regions(range), liveCountries()]);
  const top = Math.max(1, ...list.map((region) => region.visits));
  return (
    <div className="grid">
      <Card title={t.cards.map} sub={t.cards.mapSub} span={2} action={<span className="card-note">{`${list.filter((region) => region.country !== "??").length} ${t.visits.countriesCount}`}</span>}>
        <WorldMap regions={list} live={here} lang={lang} />
      </Card>
      <Card title={t.visits.perCountry}>
        {list.length ? (
          <ul className="regions">
            {list.map((region) => (
              <li key={region.country}>
                <details>
                  <summary>
                    <span>
                      {flagOf(region.country)} {countryName(region.country, lang)}
                    </span>
                    <b>{formatNumber(region.visits, lang)}</b>
                    <span className="bar-track" aria-hidden="true">
                      <span className="bar-fill" style={{ width: `${Math.max(2, (region.visits / top) * 100)}%` }} />
                    </span>
                  </summary>
                  <ul>
                    {region.cities.slice(0, 12).map((city) => (
                      <li key={city.label}>
                        <span>{city.label}</span>
                        <b>{formatNumber(city.value, lang)}</b>
                      </li>
                    ))}
                    <li className="region-time">
                      <span>{t.tiles.duration}</span>
                      <b>{formatDuration(region.seconds, lang)}</b>
                    </li>
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className="card-empty">{t.noData}</p>
        )}
      </Card>
    </div>
  );
}
