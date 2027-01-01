import Link from "next/link";
import { Icon } from "@/components/Icon";
import { formatMoneyShort } from "@/content/pricing";
import { daysLeftInMonth, dealsThisMonth, worthSum } from "@/lib/analytics/board";
import type { Pipeline, Sum, Task } from "@/lib/analytics/board";
import { BRIEF_STATUSES } from "@/lib/analytics/board";
import type { News } from "@/lib/analytics/people";
import type { Brief, Entry, Totals } from "@/lib/analytics/queries";
import { flagOf } from "@/lib/format";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import type { WaChat } from "@/lib/whatsapp/store";
import { Arch } from "./Arch";
import { eventName } from "./demo";
import { chatName } from "./Inbox";
import { TargetStepper } from "./Target";
import { adminText } from "./text";
import { When } from "./When";

/** "Rp3,2 jt + $219", or an en dash when there is nothing to add up. */
export const sumText = (sum: Sum, lang: Lang) => (sum.length ? sum.map(({ total, currency }) => formatMoneyShort(total, currency, lang)).join(" + ") : "–");

/** What the day is like in a few sentences, and the month's arch beside it. */
export function Today({ lang, name, now, before, source, demo, deals, target }: { lang: Lang; name: string; now: Totals; before: Totals; source?: Entry; demo?: string; deals: Brief[]; target: number }) {
  const t = adminText[lang];
  const hour = (new Date().getUTCHours() + 7) % 24;
  const hello = t.hero.hello[hour < 4 || hour >= 18 ? "night" : hour < 11 ? "morning" : hour < 15 ? "noon" : "evening"];
  const more = now.visits - before.visits;
  const lines = [
    now.visits || before.visits ? (more > 0 ? t.hero.more(more) : more < 0 ? t.hero.less(-more) : t.hero.same) : "",
    source && source.value > 1 ? t.hero.source(source.label) : "",
    demo ? t.hero.demo(demo) : "",
    now.chats ? t.hero.chats(now.chats) : "",
  ].filter(Boolean);
  const laid = dealsThisMonth(deals);
  const missing = target - laid.length;
  const worth = worthSum(laid);
  return (
    <section className="today">
      <div className="today-words">
        <p className="today-hello">
          {hello}, {name.split(" ")[0]} <span>{new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" }).format(new Date())}</span>
        </p>
        <h2>{now.visits ? `${t.hero.visits(now.visits)}${now.briefs ? ` ${t.hero.briefs(now.briefs)}` : ""}.` : t.hero.quiet}</h2>
        {lines.length ? <p className="today-lines">{lines.join(" ")}</p> : null}
      </div>
      <div className="today-arch">
        <Arch
          target={target}
          names={laid.map((deal) => `${deal.name}${deal.business ? ` · ${deal.business}` : ""}`)}
          label={`${t.target.title}: ${laid.length} ${t.target.of(target)}`}
          emptyLabel={t.target.empty}
          big={String(laid.length)}
          small={t.target.of(target)}
        />
      </div>
      <div className="today-target">
        <h3>{t.target.title}</h3>
        <p className="today-left">{missing > 0 ? t.target.left(missing, daysLeftInMonth()) : missing < 0 ? `${t.target.done} ${t.target.extra(-missing)}.` : t.target.done}</p>
        {worth.length ? (
          <p className="today-worth">
            <b>{sumText(worth, lang)}</b> {t.target.worth.toLowerCase()}
          </p>
        ) : (
          <p className="today-hint">{t.target.hint}</p>
        )}
        <TargetStepper target={target} lang={lang} />
      </div>
    </section>
  );
}

const TASK_ICONS: Record<Task["kind"], string> = { new: "inbox", undelivered: "mail", overdue: "clock", today: "calendar", due: "flow" };
const SHOWN = 6;

/** Everyone who waits for a founder, the most pressing first. */
export function Tasks({ lang, tasks, chats }: { lang: Lang; tasks: Task[]; chats: WaChat[] }) {
  const t = adminText[lang].tasks;
  const items = [
    ...chats.map((chat) => ({ key: `chat-${chat.id}`, icon: chat.channel as string, title: chatName(chat), what: t.chat, text: chat.lastBody, at: chat.lastAt as string | null, href: `/admin/${chat.channel}?chat=${chat.id}`, urgent: true })),
    ...tasks.map(({ kind, brief, days }) => ({
      key: `brief-${brief.id}`,
      icon: TASK_ICONS[kind],
      title: `${brief.name}${brief.business ? ` · ${brief.business}` : ""}`,
      what: t.kinds[kind](days),
      text: brief.details,
      at: kind === "new" || kind === "undelivered" ? brief.at : null,
      href: `/admin/briefs?client=${brief.id}`,
      urgent: kind === "overdue" || kind === "undelivered" || (kind === "new" && days >= 1) || (kind === "due" && days <= 0),
    })),
  ];
  if (!items.length)
    return (
      <p className="tasks-clear">
        <Icon name="check" />
        {t.clear}
      </p>
    );
  return (
    <>
      <ul className="tasks">
        {items.slice(0, SHOWN).map((item) => (
          <li key={item.key}>
            <Link href={localize(lang, item.href)}>
              <span className={`task-icon${item.urgent ? " is-urgent" : ""}`}>
                <Icon name={item.icon} />
              </span>
              <span className="task-words">
                <span className="task-head">
                  <b>{item.title}</b>
                  {item.at ? <When at={item.at} lang={lang} /> : null}
                </span>
                <small className={item.urgent ? "is-urgent" : undefined}>{item.what}</small>
                {item.text ? <span>{item.text}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {items.length > SHOWN ? (
        <Link className="tasks-more" href={localize(lang, "/admin/briefs")}>
          {t.more(items.length - SHOWN)}
        </Link>
      ) : null}
    </>
  );
}

const NEWS_ICONS: Record<News["kind"], string> = { visit: "globe", demo: "browser", cta: "arrow", search: "search", brief: "inbox", chat: "chat", whatsapp: "whatsapp", instagram: "instagram", user: "user" };

/** The latest from the site and the inboxes, newest first. */
export function NewsFeed({ lang, items }: { lang: Lang; items: News[] }) {
  const t = adminText[lang].news;
  if (!items.length) return <p className="card-empty">{adminText[lang].empty}</p>;
  const textOf = (item: News) => (item.kind === "whatsapp" || item.kind === "instagram" ? t.message(item.label, item.place) : t[item.kind](eventName(item.kind, item.label)));
  const hrefOf = (item: News) =>
    item.kind === "brief" ? `/admin/briefs?client=${item.id}` : item.kind === "chat" ? `/admin/chat?c=${encodeURIComponent(item.id)}` : item.kind === "whatsapp" || item.kind === "instagram" ? `/admin/${item.kind}?chat=${item.id}` : item.kind === "user" ? "/admin/users" : "/admin/visitors?view=people";
  return (
    <ol className="news">
      {items.map((item, index) => (
        <li key={`${item.kind}-${item.at}-${index}`} data-kind={item.kind}>
          <Link href={localize(lang, hrefOf(item))}>
            <Icon name={NEWS_ICONS[item.kind]} />
            <span>
              {textOf(item)}
              {item.country && item.kind !== "brief" ? (
                <small>
                  {flagOf(item.country)} {item.place}
                </small>
              ) : null}
            </span>
            <When at={item.at} lang={lang} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** How many clients stand in each column of the board, and what they are worth. */
export function PipelineList({ lang, pipeline }: { lang: Lang; pipeline: Pipeline }) {
  const t = adminText[lang].briefs;
  const top = Math.max(1, ...BRIEF_STATUSES.map((status) => pipeline.byStatus[status].count));
  return (
    <ol className="pipe">
      {BRIEF_STATUSES.map((status) => {
        const { count, worth } = pipeline.byStatus[status];
        return (
          <li key={status} className={`pipe-${status}`}>
            <span>{t.status[status]}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar-fill" style={{ width: count ? `${Math.max(4, (count / top) * 100)}%` : 0 }} />
            </span>
            <small>{status === "lost" || !count ? "" : sumText(worth, lang)}</small>
            <b>{count}</b>
          </li>
        );
      })}
    </ol>
  );
}
