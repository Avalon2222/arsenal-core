import type { Metadata } from "next";
import { Card } from "@/components/admin/Card";
import { BarList } from "@/components/admin/charts/BarList";
import { Heatmap } from "@/components/admin/charts/Heatmap";
import { Segmented } from "@/components/admin/charts/Segmented";
import { TimeSeries } from "@/components/admin/charts/TimeSeries";
import { PageHead } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch } from "@/components/admin/range";
import { adminText } from "@/components/admin/text";
import { byColumn, heatmap, series, topCampaigns, topCities, topCountries, topEvents, topPages, topReferrers, topSources } from "@/lib/analytics/queries";
import { isAdmin } from "@/lib/auth/current";
import { countryName, flagOf, formatDuration, formatNumber } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Visitors" };

export default async function VisitorsPage({ searchParams }: PageProps<"/[lang]/admin/visitors">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang];
  const range = rangeFromSearch(await searchParams);
  const [points, pages, sources, referrers, campaigns, countries, cities, devices, browsers, systems, langs, grid, cta, outbound, services, switches] = await Promise.all([
    series(range),
    topPages(range, 15),
    topSources(range, 10),
    topReferrers(range, 10),
    topCampaigns(range, 10),
    topCountries(range, 10),
    topCities(range, 10),
    byColumn(range, "device", 3),
    byColumn(range, "browser", 6),
    byColumn(range, "os", 6),
    byColumn(range, "lang", 2),
    heatmap(range),
    topEvents(range, "cta", 8),
    topEvents(range, "outbound", 8),
    topEvents(range, "service_click", 6),
    topEvents(range, "lang_switch", 2),
  ]);
  return (
    <>
      <PageHead title={t.nav.visitors}>
        <RangePicker current={range.key} lang={lang} path={localize(lang, "/admin/visitors")} />
      </PageHead>
      <div className="grid">
        <Card title={t.cards.traffic} sub={t.cards.trafficSub} span={3}>
          <TimeSeries points={points} unit={range.unit} lang={lang} labels={t.series} />
        </Card>
        <Card title={t.cards.pages} span={2}>
          <BarList entries={pages} lang={lang} unit={t.columns.visits} empty={t.noData} extra={(entry) => `${formatNumber(entry.extra ?? 0, lang)} ${t.columns.views} · ${formatDuration(entry.extra2 ?? 0, lang)}`} />
        </Card>
        <Card title={t.cards.sources}>
          <BarList entries={sources} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.referrers}>
          <BarList entries={referrers} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.campaigns} sub={t.cards.campaignsSub}>
          <BarList entries={campaigns} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.cta} sub={t.cards.ctaSub}>
          <BarList entries={cta} lang={lang} unit={t.columns.clicks} empty={t.noData} />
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
        <Card title={t.cards.cities}>
          <BarList entries={cities} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.devices}>
          <Segmented entries={devices} lang={lang} names={t.devices} empty={t.noData} />
        </Card>
        <Card title={t.cards.browsers}>
          <BarList entries={browsers} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.systems}>
          <BarList entries={systems} lang={lang} unit={t.columns.visits} empty={t.noData} />
        </Card>
        <Card title={t.cards.languages}>
          <Segmented entries={langs} lang={lang} names={t.langs} empty={t.noData} />
          {switches.length ? (
            <p className="note">
              {t.cards.languageSwitch}: {switches.map((entry) => `${t.langs[entry.label as "en" | "id"] ?? entry.label} ${formatNumber(entry.value, lang)}`).join(" · ")}
            </p>
          ) : null}
        </Card>
        <Card title={t.cards.hours} sub={t.cards.hoursSub} span={2}>
          <Heatmap grid={grid} lang={lang} weekdays={t.weekdays} empty={t.noData} />
        </Card>
        <Card title={t.cards.services}>
          <BarList entries={services} lang={lang} unit={t.columns.clicks} empty={t.noData} />
        </Card>
        <Card title={t.cards.outbound}>
          <BarList entries={outbound} lang={lang} unit={t.columns.clicks} empty={t.noData} />
        </Card>
      </div>
    </>
  );
}
