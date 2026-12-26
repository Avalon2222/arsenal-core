import type { Metadata } from "next";
import { PageHead } from "@/components/admin/PageHead";
import { RangePicker } from "@/components/admin/RangePicker";
import { rangeFromSearch } from "@/components/admin/range";
import { adminText } from "@/components/admin/text";
import { conversationTurns, listConversations } from "@/lib/analytics/queries";
import { isAdmin } from "@/lib/auth/current";
import { formatDateTime, formatDuration, timeAgo } from "@/lib/format";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Chat" };

export default async function ChatPage({ searchParams }: PageProps<"/[lang]/admin/chat">) {
  if (!(await isAdmin())) return null;
  const lang = await getLang();
  const t = adminText[lang].chat;
  const range = rangeFromSearch(await searchParams);
  const conversations = await listConversations(range);
  const turns = await Promise.all(conversations.map((conversation) => conversationTurns(conversation.id)));
  return (
    <>
      <PageHead title={t.title} lead={t.lead}>
        <RangePicker current={range.key} lang={lang} path={localize(lang, "/admin/chat")} />
      </PageHead>
      {conversations.length ? (
        <div className="convos">
          {conversations.map((conversation, index) => (
            <details key={conversation.id} className="convo" open={index === 0}>
              <summary>
                <b>{conversation.first}</b>
                <small>
                  {conversation.who ? <span className="convo-who">{conversation.who}</span> : null}
                  {t.messages(conversation.messages)} · {conversation.mode === "ai" ? t.mode.ai : t.mode.quick} · {conversation.lang === "id" ? "ID" : "EN"}
                </small>
                <small title={formatDateTime(conversation.startedAt, lang, "long")}>{timeAgo(conversation.startedAt, lang)}</small>
              </summary>
              <div className="turns">
                {turns[index]!.map((turn) => (
                  <div key={turn.id} style={{ display: "contents" }}>
                    <p className="turn turn-q">
                      <small>{t.question}</small>
                      {turn.question}
                    </p>
                    <p className="turn turn-a">
                      <small>
                        {t.answer} · {turn.mode === "ai" ? t.mode.ai : t.mode.quick} · {formatDuration(turn.ms / 1000, lang)}
                      </small>
                      {turn.reply}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <p className="card-empty">{t.none}</p>
      )}
    </>
  );
}
