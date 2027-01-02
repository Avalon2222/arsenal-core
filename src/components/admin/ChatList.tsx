"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import type { Conversation } from "@/lib/analytics/queries";
import type { Lang } from "@/lib/i18n";
import { LinkWait } from "./LinkWait";
import { adminText } from "./text";
import { When } from "./When";

/** The conversations with the assistant on the site, with a filter above them. */
export function ChatList({ conversations, open, href, lang }: { conversations: Conversation[]; open: string; href: string; lang: Lang }) {
  const t = adminText[lang].chat;
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const shown = conversations.filter((item) => !words || `${item.first} ${item.who}`.toLowerCase().includes(words));
  return (
    <div className="wa-list">
      <label className="find">
        <Icon name="search" />
        <input type="search" value={query} placeholder={t.find} aria-label={t.find} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul>
        {shown.map((item) => (
          <li key={item.id}>
            <Link href={`${href}${href.includes("?") ? "&" : "?"}c=${encodeURIComponent(item.id)}`} scroll={false} aria-current={item.id === open ? "true" : undefined}>
              <b>{item.first}</b>
              <When at={item.startedAt} lang={lang} />
              <span className="wa-last">{[item.who, t.messages(item.messages), item.mode === "ai" ? t.mode.ai : t.mode.quick, item.lang === "id" ? "ID" : "EN"].filter(Boolean).join(" · ")}</span>
              <LinkWait />
            </Link>
          </li>
        ))}
      </ul>
      {shown.length ? null : <p className="card-empty">{t.noMatch}</p>}
    </div>
  );
}
