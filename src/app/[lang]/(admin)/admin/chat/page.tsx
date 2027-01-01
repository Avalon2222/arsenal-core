import { adminTitle } from "@/components/admin/title";
import Link from "next/link";
import { Card } from "@/components/admin/Card";
import { BarList } from "@/components/admin/charts/BarList";
import { ChatList } from "@/components/admin/ChatList";
import { PageHead, Tile } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch, rangeQuery } from "@/components/admin/range";
import { adminText } from "@/components/admin/text";
import { Icon } from "@/components/Icon";
import { chatStats, topTopics } from "@/lib/analytics/people";
import { conversationTurns, listConversations } from "@/lib/analytics/queries";
import { isAdmin } from "@/lib/auth/current";
import { formatDateTime, formatNumber } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const generateMetadata = adminTitle("chat");

export default async function ChatPage({ searchParams }: PageProps<"/[lang]/admin/chat">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const text = adminText[lang];
  const t = text.chat;
  const params = await searchParams;
  const range = rangeFromSearch(params);
  const picked = typeof params.c === "string" ? params.c.slice(0, 80) : "";
  const [conversations, stats, topics, turns] = await Promise.all([listConversations(range, 200), chatStats(range), topTopics(range), picked ? conversationTurns(picked) : []]);
  // A conversation found through the search may lie outside the chosen period, and opens all the same.
  const open = turns.length ? { id: picked, first: turns[0]!.question, at: turns[0]!.at, who: conversations.find((item) => item.id === picked)?.who ?? "" } : null;
  const path = localize(lang, "/admin/chat");
  const back = `${path}${rangeQuery(range)}`;
  const seconds = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 1 }).format(stats.ms / 1000);
  return (
    <>
      <PageHead title={t.title} lead={t.lead}>
        <RangePicker range={range} lang={lang} path={path} people={false} />
      </PageHead>
      <div className={`tiles tiles-4 wa-tiles${open ? " is-open" : ""}`}>
        <Tile label={t.tiles.conversations} value={formatNumber(stats.conversations, lang)} />
        <Tile label={t.tiles.questions} value={formatNumber(stats.questions, lang)} />
        <Tile label={t.tiles.ai} value={stats.questions ? `${stats.aiShare}%` : "–"} />
        <Tile label={t.tiles.ms} value={stats.ms ? `${seconds} ${lang === "id" ? "dtk" : "s"}` : "–"} />
      </div>
      {conversations.length || open ? (
        <div className={`wa${open ? " is-open" : ""}`}>
          <ChatList conversations={conversations} open={open?.id ?? ""} href={back} lang={lang} />
          {open ? (
            <section className="wa-chat" aria-label={open.first}>
              <header className="wa-head">
                <Link className="wa-back" href={back} scroll={false}>
                  <Icon name="chevron" />
                  {t.back}
                </Link>
                <div>
                  <h2>{open.who || t.question}</h2>
                  <p>{formatDateTime(open.at, lang, "long")}</p>
                </div>
              </header>
              <div className="wa-messages" tabIndex={0}>
                {turns.map((turn) => (
                  <div key={turn.id} style={{ display: "contents" }}>
                    <div className="wa-msg wa-customer">
                      <p>{turn.question}</p>
                    </div>
                    <div className="wa-msg wa-bot">
                      <small>
                        {t.answer} · {turn.mode === "ai" ? t.mode.ai : t.mode.quick}
                      </small>
                      <p>{turn.reply}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className="wa-chat wa-pick">
              <div className="topics">
                <Card title={text.cards.topics} sub={text.cards.topicsSub}>
                  <BarList entries={topics} lang={lang} unit="" empty={text.noData} label={(entry) => text.topics[entry.label as keyof typeof text.topics]} />
                </Card>
                <p>{t.pick}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="card-empty">{t.none}</p>
      )}
    </>
  );
}
