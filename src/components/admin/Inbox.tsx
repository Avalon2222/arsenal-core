import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { LinkWait } from "@/components/admin/LinkWait";
import { PageHead, Tile } from "@/components/admin/PageHead";
import { inboxText } from "@/components/admin/text";
import type { InboxText } from "@/components/admin/text";
import { ThreadScroll, WhatsappDelete, WhatsappReply, WhatsappText } from "@/components/admin/WhatsappThread";
import { Icon } from "@/components/Icon";
import { site, whatsappDisplay } from "@/content/site";
import { whatsappBotAction, whatsappDoneAction } from "@/lib/auth/admin-actions";
import { formatDateTime, formatNumber, timeAgo } from "@/lib/format";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { instagramProblem, instagramReady } from "@/lib/instagram/api";
import type { Channel } from "@/lib/whatsapp/events";
import { whatsappReady } from "@/lib/whatsapp/send";
import { botActive, botEnabled, chatById, chatMessages, isWaiting, listChats, monthUsage, windowOpen } from "@/lib/whatsapp/store";
import type { WaChat } from "@/lib/whatsapp/store";

/** What Meta delivers free of charge per number, and what the provider's free plan carries, each month. */
const FREE_REPLIES = 1000;
const FREE_MESSAGES = 2000;

type Words = InboxText;

const phoneText = (phone: string) => (phone ? `+${phone.replace(/^62(\d{3})(\d{3,4})(\d+)$/, "62 $1-$2-$3")}` : "");
/** The name to call a chat by: the person's own, their username, or their number. */
export const chatName = (chat: WaChat) => chat.name || (chat.handle ? `@${chat.handle}` : "") || phoneText(chat.phone) || (chat.channel === "instagram" ? "Instagram" : "WhatsApp");
/** What identifies the person beside the name. */
const addressOf = (chat: WaChat) => (chat.handle ? `@${chat.handle}` : phoneText(chat.phone));
const kindText = (t: Words, kind: string) => (kind === "text" || kind === "button" || kind === "interactive" || kind === "template" ? "" : t.kinds[kind as keyof Words["kinds"]] || t.kinds.other);

/** The chats of one channel, with the open one beside the list. Shared by /admin/whatsapp and /admin/instagram, which check for an admin first. */
export async function Inbox({ channel, picked }: { channel: Channel; picked: number }) {
  const lang = await getLang();
  const t = inboxText(lang, channel);
  const [chats, enabled, usage, found] = await Promise.all([listChats(200, channel), botEnabled(channel), monthUsage(channel), picked ? chatById(picked) : null]);
  const open = found?.channel === channel ? found : null;
  const messages = open ? await chatMessages(open.id) : [];
  const instagram = channel === "instagram";
  const ready = instagram ? instagramReady() : whatsappReady();
  const problem = instagram && ready ? await instagramProblem() : "";
  const to = (id?: number) => localize(lang, `/admin/${channel}${id ? `?chat=${id}` : ""}`);
  const waiting = chats.filter((chat) => isWaiting(chat, enabled)).length;
  const n = (value: number) => formatNumber(value, lang);
  return (
    <>
      <AutoRefresh every={10_000} />
      <PageHead title={t.title} lead={t.lead}>
        <div className="wa-switch">
          <span className={`live${ready && !problem ? "" : " is-quiet"}`}>
            <i aria-hidden="true" /> {instagram ? site.social.find((item) => item.kind === "instagram")?.handle : whatsappDisplay()}
          </span>
          <BotSwitch channel={channel} on={enabled} label={enabled ? t.turnOff : t.turnOn}>
            {t.bot}: {enabled ? t.on : t.off}
          </BotSwitch>
        </div>
      </PageHead>

      {ready ? null : (
        <p className="wa-setup">
          <b>{t.setup}.</b> {t.setupText}
        </p>
      )}

      {problem ? (
        <p className="wa-setup">
          <b>{t.broken}.</b> {problem}
        </p>
      ) : null}

      <div className={`tiles tiles-4 wa-tiles${open ? " is-open" : ""}`}>
        <Tile label={t.tiles.waiting} value={n(waiting)} lead={waiting > 0} />
        <Tile label={t.tiles.chats} value={n(usage.chats)} />
        <Tile label={t.tiles.replies} value={n(usage.replies)} note={instagram ? undefined : t.ofFree(n(FREE_REPLIES))} />
        <Tile label={t.tiles.messages} value={n(usage.messages)} note={instagram ? undefined : t.ofFree(n(FREE_MESSAGES))} />
      </div>

      {chats.length ? (
        <div className={`wa${open ? " is-open" : ""}`}>
          <ul className="wa-list">
            {chats.map((chat) => (
              <li key={chat.id}>
                <Link href={to(chat.id)} scroll={false} aria-current={open?.id === chat.id ? "true" : undefined}>
                  <b>{chatName(chat)}</b>
                  <time dateTime={chat.lastAt}>{timeAgo(chat.lastAt, lang)}</time>
                  <span className="wa-last">
                    {chat.lastAuthor && chat.lastAuthor !== "customer" ? `${t.author[chat.lastAuthor]}: ` : ""}
                    {chat.lastBody || kindText(t, chat.lastKind)}
                  </span>
                  {isWaiting(chat, enabled) ? <i className="wa-dot" role="img" aria-label={t.waiting} /> : null}
                  <LinkWait />
                </Link>
              </li>
            ))}
          </ul>
          {open ? (
            <section className="wa-chat" aria-label={chatName(open)}>
              <header className="wa-head">
                <Link className="wa-back" href={to()} scroll={false}>
                  <Icon name="chevron" />
                  {t.back}
                </Link>
                <div>
                  <h2>{chatName(open)}</h2>
                  <p>
                    {open.name && addressOf(open) ? `${addressOf(open)} · ` : ""}
                    {stateOf(open, enabled, t, lang)}
                  </p>
                </div>
                <div className="wa-actions">
                  <Link className="btn btn-sm" href={`${localize(lang, "/admin/briefs")}?${new URLSearchParams({ add: "1", name: chatName(open), reach: addressOf(open), source: instagram ? "Instagram" : "WhatsApp" })}`}>
                    <Icon name="plus" />
                    {t.toClient}
                  </Link>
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
                    <BotSwitch channel={channel} id={open.id} on={botActive(open, enabled)} label={botActive(open, enabled) ? t.chatOff : t.chatOn}>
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
                    {kindText(t, message.kind) ? (
                      <em>
                        {kindText(t, message.kind)}
                        {message.kind !== "comment" ? null : message.link ? (
                          <>
                            {" "}
                            <a href={message.link} target="_blank" rel="noopener noreferrer">
                              {t.post}
                            </a>
                          </>
                        ) : (
                          ` ${t.post}`
                        )}
                      </em>
                    ) : null}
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
              {!ready ? null : windowOpen(open) ? <WhatsappReply key={`reply-${open.id}`} id={open.id} lang={lang} channel={channel} /> : <p className="wa-hint">{t.closed}</p>}
              <footer className="wa-foot">
                {open.phone ? (
                  <a className="btn btn-sm wa-web" href={`https://web.whatsapp.com/send?phone=${open.phone}`} target="_blank" rel="noopener noreferrer">
                    <Icon name="whatsapp" />
                    {t.open}
                  </a>
                ) : null}
                {open.handle ? (
                  <a className="btn btn-sm wa-web" href={`https://ig.me/m/${encodeURIComponent(open.handle)}`} target="_blank" rel="noopener noreferrer">
                    <Icon name="instagram" />
                    {t.open}
                  </a>
                ) : null}
                <WhatsappDelete id={open.id} lang={lang} channel={channel} />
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
function BotSwitch({ channel, id, on, label, children }: { channel: Channel; id?: number; on: boolean; label: string; children: React.ReactNode }) {
  return (
    <form action={whatsappBotAction}>
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="channel" value={channel} />
      <input type="hidden" name="on" value={on ? "no" : "yes"} />
      <button className={`btn btn-sm wa-toggle${on ? " is-on" : ""}`} type="submit" title={label} aria-label={label}>
        <i aria-hidden="true" />
        <span>{children}</span>
      </button>
    </form>
  );
}
