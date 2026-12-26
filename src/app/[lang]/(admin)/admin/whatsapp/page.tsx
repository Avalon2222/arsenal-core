import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { PageHead } from "@/components/admin/PageHead";
import { adminText } from "@/components/admin/text";
import { ThreadScroll, WhatsappDelete, WhatsappReply, WhatsappText } from "@/components/admin/WhatsappThread";
import { Icon } from "@/components/Icon";
import { whatsappDisplay } from "@/content/site";
import { whatsappBotAction, whatsappDoneAction } from "@/lib/auth/admin-actions";
import { isAdmin } from "@/lib/auth/current";
import { formatDateTime, formatNumber, timeAgo } from "@/lib/format";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { whatsappReady } from "@/lib/whatsapp/send";
import { botActive, botEnabled, chatById, chatMessages, isWaiting, listChats, monthUsage, windowOpen } from "@/lib/whatsapp/store";
import type { WaChat } from "@/lib/whatsapp/store";

export const metadata: Metadata = { title: "WhatsApp" };

/** What Meta delivers free of charge per number, and what the provider's free plan carries, each month. */
const FREE_REPLIES = 1000;
const FREE_MESSAGES = 2000;

type Words = (typeof adminText)["en"]["whatsapp"];

const phoneText = (phone: string) => (phone ? `+${phone.replace(/^62(\d{3})(\d{3,4})(\d+)$/, "62 $1-$2-$3")}` : "");
const nameOf = (chat: WaChat) => chat.name || phoneText(chat.phone) || "WhatsApp";
const kindText = (t: Words, kind: string) => (kind === "text" || kind === "button" || kind === "interactive" || kind === "template" ? "" : t.kinds[kind as keyof Words["kinds"]] || t.kinds.other);

export default async function WhatsappPage({ searchParams }: PageProps<"/[lang]/admin/whatsapp">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].whatsapp;
  const picked = Number((await searchParams).chat) || 0;
  const [chats, enabled, usage, open, messages] = await Promise.all([listChats(), botEnabled(), monthUsage(), picked ? chatById(picked) : null, picked ? chatMessages(picked) : []]);
  const ready = whatsappReady();
  const to = (id?: number) => localize(lang, `/admin/whatsapp${id ? `?chat=${id}` : ""}`);
  const waiting = chats.filter((chat) => isWaiting(chat, enabled)).length;
  const n = (value: number) => formatNumber(value, lang);
  return (
    <>
      <AutoRefresh every={10_000} />
      <PageHead title={t.title} lead={t.lead}>
        <div className="wa-switch">
          <span className={`live${ready ? "" : " is-quiet"}`}>
            <i aria-hidden="true" /> {whatsappDisplay()}
          </span>
          <BotSwitch on={enabled} label={enabled ? t.turnOff : t.turnOn}>
            {t.bot}: {enabled ? t.on : t.off}
          </BotSwitch>
        </div>
      </PageHead>

      {ready ? null : (
        <p className="wa-setup">
          <b>{t.setup}.</b> {t.setupText}
        </p>
      )}

      <div className={`tiles wa-tiles${open ? " is-open" : ""}`}>
        <Tile label={t.tiles.waiting} value={n(waiting)} lead={waiting > 0} />
        <Tile label={t.tiles.chats} value={n(usage.chats)} />
        <Tile label={t.tiles.replies} value={n(usage.replies)} note={t.ofFree(n(FREE_REPLIES))} />
        <Tile label={t.tiles.messages} value={n(usage.messages)} note={t.ofFree(n(FREE_MESSAGES))} />
      </div>

      {chats.length ? (
        <div className={`wa${open ? " is-open" : ""}`}>
          <ul className="wa-list">
            {chats.map((chat) => (
              <li key={chat.id}>
                <Link href={to(chat.id)} scroll={false} aria-current={open?.id === chat.id ? "true" : undefined}>
                  <b>{nameOf(chat)}</b>
                  <time dateTime={chat.lastAt}>{timeAgo(chat.lastAt, lang)}</time>
                  <span className="wa-last">
                    {chat.lastAuthor && chat.lastAuthor !== "customer" ? `${t.author[chat.lastAuthor]}: ` : ""}
                    {chat.lastBody || kindText(t, chat.lastKind)}
                  </span>
                  {isWaiting(chat, enabled) ? <i className="wa-dot" role="img" aria-label={t.waiting} /> : null}
                </Link>
              </li>
            ))}
          </ul>
          {open ? (
            <section className="wa-chat" aria-label={nameOf(open)}>
              <header className="wa-head">
                <Link className="wa-back" href={to()} scroll={false}>
                  <Icon name="chevron" />
                  {t.back}
                </Link>
                <div>
                  <h2>{nameOf(open)}</h2>
                  <p>
                    {open.name && open.phone ? `${phoneText(open.phone)} · ` : ""}
                    {stateOf(open, enabled, t, lang)}
                  </p>
                </div>
                <div className="wa-actions">
                  {isWaiting(open, enabled) ? (
                    <form action={whatsappDoneAction}>
                      <input type="hidden" name="id" value={open.id} />
                      <button className="btn btn-sm" type="submit">
                        <Icon name="check" />
                        {t.done}
                      </button>
                    </form>
                  ) : null}
                  {enabled ? (
                    <BotSwitch id={open.id} on={botActive(open, enabled)} label={botActive(open, enabled) ? t.chatOff : t.chatOn}>
                      {t.bot}: {botActive(open, enabled) ? t.on : t.off}
                    </BotSwitch>
                  ) : null}
                </div>
              </header>
              <ThreadScroll key={`chat-${open.id}`} last={messages.at(-1)?.id ?? 0}>
                {messages.map((message) => (
                  <div key={message.id} className={`wa-msg wa-${message.author}`}>
                    <small>
                      {t.author[message.author]}
                      {message.author === "founder" && message.origin === "app" ? ` ${t.viaApp}` : ""}
                    </small>
                    {kindText(t, message.kind) ? <em>{kindText(t, message.kind)}</em> : null}
                    {message.body ? <WhatsappText text={message.body} /> : null}
                    <small>
                      <time dateTime={message.at}>{formatDateTime(message.at, lang)}</time>
                      {message.author !== "customer" && message.status ? (
                        <span className={message.status === "failed" ? "wa-error" : undefined}>
                          {" · "}
                          {t.status[message.status]}
                          {message.status === "failed" && message.error ? ` (${message.error})` : ""}
                        </span>
                      ) : null}
                    </small>
                  </div>
                ))}
              </ThreadScroll>
              {!ready ? null : windowOpen(open) ? <WhatsappReply key={`reply-${open.id}`} id={open.id} lang={lang} /> : <p className="wa-hint">{t.closed}</p>}
              <footer className="wa-foot">
                {open.phone ? (
                  <a className="btn btn-sm wa-web" href={`https://web.whatsapp.com/send?phone=${open.phone}`} target="_blank" rel="noopener noreferrer">
                    <Icon name="whatsapp" />
                    {t.open}
                  </a>
                ) : null}
                <WhatsappDelete id={open.id} lang={lang} />
              </footer>
            </section>
          ) : (
            <p className="wa-chat wa-pick">{t.pick}</p>
          )}
        </div>
      ) : (
        <p className="card-empty">{t.none}</p>
      )}
      <p className="note">{t.kept}</p>
    </>
  );
}

function stateOf(chat: WaChat, enabled: boolean, t: Words, lang: Lang): string {
  if (!enabled) return t.allOff;
  if (!chat.bot) return t.quiet;
  return chat.pausedUntil ? t.paused(formatDateTime(chat.pausedUntil, lang, "date")) : t.active;
}

/** Turns the assistant on or off, everywhere or in the chat with this id. */
function BotSwitch({ id, on, label, children }: { id?: number; on: boolean; label: string; children: React.ReactNode }) {
  return (
    <form action={whatsappBotAction}>
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="on" value={on ? "no" : "yes"} />
      <button className={`btn btn-sm wa-toggle${on ? " is-on" : ""}`} type="submit" title={label} aria-label={label}>
        <i aria-hidden="true" />
        <span>{children}</span>
      </button>
    </form>
  );
}

function Tile({ label, value, note, lead = false }: { label: string; value: string; note?: string; lead?: boolean }) {
  return (
    <div className={`tile${lead ? " tile-lead" : ""}`}>
      <p className="tile-label">{label}</p>
      <p className="tile-value">{value}</p>
      {note ? <p className="tile-delta">{note}</p> : null}
    </div>
  );
}
