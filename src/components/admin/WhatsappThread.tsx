"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { whatsappDeleteAction, whatsappReplyAction } from "@/lib/auth/admin-actions";
import type { FormState } from "@/lib/auth/actions";
import type { Lang } from "@/lib/i18n";
import { Icon } from "../Icon";
import type { Channel } from "@/lib/whatsapp/events";
import { inboxText } from "./text";

/** Keeps the newest message in view, unless someone scrolled up to read. */
export function ThreadScroll({ last, children }: { last: number; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  useEffect(() => {
    if (box.current && atEnd.current) box.current.scrollTop = box.current.scrollHeight;
  }, [last]);
  return (
    <div
      ref={box}
      className="wa-messages"
      tabIndex={0}
      onScroll={(event) => {
        const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
        atEnd.current = scrollHeight - scrollTop - clientHeight < 60;
      }}
    >
      {children}
    </div>
  );
}

/** Shows *bold*, _italic_ and ~struck~ words the way WhatsApp does. Everything else stays plain text. */
export function WhatsappText({ text }: { text: string }) {
  return (
    <p>
      {text.split(/((?<![\p{L}\p{N}])(?:\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~)(?![\p{L}\p{N}]))/u).map((part, index) => {
        if (index % 2 === 0) return part;
        const inner = part.slice(1, -1);
        return part[0] === "*" ? <b key={index}>{inner}</b> : part[0] === "_" ? <i key={index}>{inner}</i> : <s key={index}>{inner}</s>;
      })}
    </p>
  );
}

/** The reply box. What someone is typing survives the dashboard's own refresh and a failed attempt. */
export function WhatsappReply({ id, lang, channel }: { id: number; lang: Lang; channel: Channel }) {
  const t = inboxText(lang, channel);
  const [state, send, sending] = useActionState(whatsappReplyAction, {} as FormState);
  const [text, setText] = useState("");
  useEffect(() => {
    if (state.ok) setText("");
  }, [state]);
  return (
    <form action={send} className="wa-reply">
      <input type="hidden" name="id" value={id} />
      <textarea
        id="wa-body"
        name="body"
        rows={2}
        maxLength={4000}
        required
        placeholder={t.reply}
        aria-label={t.reply}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit();
        }}
      />
      <button className="btn btn-sm btn-primary" type="submit" disabled={sending || !text.trim()} aria-busy={sending}>
        <Icon name="send" />
        {sending ? t.sending : t.send}
      </button>
      <p className="wa-hint" role="status">
        {state.error ? <span className="wa-error">{state.error === "closed" ? t.closed : `${t.sendFailed}: ${state.error}`}</span> : state.ok && !text ? t.sentOk : t.replyHint}
      </p>
    </form>
  );
}

export function WhatsappDelete({ id, lang, channel }: { id: number; lang: Lang; channel: Channel }) {
  const t = inboxText(lang, channel);
  return (
    <form
      action={whatsappDeleteAction}
      onSubmit={(event) => {
        if (!window.confirm(t.confirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-sm btn-danger" type="submit">
        {t.delete}
      </button>
    </form>
  );
}
