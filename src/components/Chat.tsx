"use client";

import { Link } from "./Link";
import { useCallback, useEffect, useRef, useState } from "react";
import { firstNameOf, useAccount } from "@/lib/auth/me-client";
import type { ReactNode } from "react";
import { site, whatsappLink } from "@/content/site";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { pickedCurrency } from "@/lib/currency";
import { newId, track } from "@/lib/track";
import { FabRing } from "./FabRing";
import { Icon } from "./Icon";
import { LegalText } from "./legal/LegalText";
import { useLang } from "./LangProvider";

type Message = { role: "user" | "assistant"; content: string; error?: boolean };
type Mode = "idle" | "ai" | "quick";

const OPEN_EVENT = "quartermaster:open";

const TEXT = {
  en: {
    greeting: `Hello! I am the Quartermaster, ${site.name}'s assistant. Ask me about services, packages or timelines, in English or Bahasa Indonesia.`,
    greetingFor: (name: string, role: string) =>
      role === "admin"
        ? `Hello, ${name}! Good to see you. I can walk you through the services and packages the way a visitor sees them, or you can ask me how many briefs are waiting.`
        : `Hello, ${name}! Welcome back. Ask me about services, packages or timelines, or about the status of your brief.`,
    suggestions: ["What is in a website package?", "Can a chatbot take orders on WhatsApp?", "How long does a dashboard take?", "Apa isi paket chatbot?"],
    suggestionsFor: { admin: ["How many new briefs are waiting?", "What is in a website package?", "How long does a dashboard take?"], member: ["What is the status of my brief?", "What is in a website package?", "How long does a dashboard take?"] } as Record<string, string[]>,
    modes: { idle: "Services, packages, timelines", ai: "AI answers, live", quick: "Quick answers mode" } as Record<Mode, string>,
    busy: "That is a lot of questions in a short time. Give me a few minutes, or [send a brief](/#contact) in the meantime.",
    offline: "I could not reach the server just now. Please try again in a moment, or [send a brief](/#contact) instead.",
    fabSub: "Ask about services and packages",
    person: "Chat with a founder on WhatsApp",
    close: "Close assistant",
    grow: "Make the assistant larger",
    shrink: "Make the assistant smaller",
    typing: "The assistant is typing",
    question: "Your question",
    placeholder: "Ask about our services",
    send: "Send",
    note: "This is a live example of the assistants we build. Please leave out anything private. [Privacy](/privacy)",
  },
  id: {
    greeting: `Halo! Saya Quartermaster, asisten ${site.name}. Tanyakan soal layanan, paket, atau lama pengerjaan, dalam Bahasa Indonesia atau Inggris.`,
    greetingFor: (name: string, role: string) =>
      role === "admin"
        ? `Halo, ${name}! Senang bertemu lagi. Saya bisa menjelaskan layanan dan paket seperti yang dilihat pengunjung, atau tanyakan berapa brief yang sedang menunggu.`
        : `Halo, ${name}! Selamat datang kembali. Tanyakan soal layanan, paket, lama pengerjaan, atau status brief Anda.`,
    suggestions: ["Apa isi paket website?", "Bisa chatbot terima order di WhatsApp?", "Berapa lama bikin dashboard?", "What is in a chatbot package?"],
    suggestionsFor: { admin: ["Ada berapa brief baru yang menunggu?", "Apa isi paket website?", "Berapa lama bikin dashboard?"], member: ["Bagaimana status brief saya?", "Apa isi paket website?", "Berapa lama bikin dashboard?"] } as Record<string, string[]>,
    modes: { idle: "Layanan, paket, waktu", ai: "Jawaban AI, live", quick: "Mode jawaban cepat" } as Record<Mode, string>,
    busy: "Pertanyaannya banyak sekali dalam waktu singkat. Beri saya beberapa menit, atau [kirim brief](/#contact) dulu.",
    offline: "Saya belum bisa terhubung ke server. Coba lagi sebentar, atau [kirim brief](/#contact) saja.",
    fabSub: "Tanya soal layanan dan paket",
    person: "Ngobrol dengan founder di WhatsApp",
    close: "Tutup asisten",
    grow: "Perbesar asisten",
    shrink: "Perkecil asisten",
    typing: "Asisten sedang mengetik",
    question: "Pertanyaan Anda",
    placeholder: "Tanya soal layanan kami",
    send: "Kirim",
    note: "Ini contoh live asisten yang kami bangun. Mohon jangan tulis data pribadi. [Privasi](/privacy)",
  },
} satisfies Record<Lang, unknown>;

/** Opens the assistant from anywhere on the page, optionally asking a question straight away. */
export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { question } }));
}

/* ---------- a very small Markdown renderer: paragraphs, lists, bold, strikethrough and links ---------- */

function renderInline(text: string, onNavigate: () => void, lang: Lang): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\*\*\[([^\]]+)\]\(([^)\s]+)\)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|~~([^~]+)~~/g;
  let last = 0;
  let key = 0;
  const link = (label: string, href: string, bold: boolean) => {
    const content = bold ? <strong>{label}</strong> : label;
    if (href.startsWith("/")) {
      return (
        <Link key={key++} href={localize(lang, href)} onClick={onNavigate}>
          {content}
        </Link>
      );
    }
    if (/^(https?:|mailto:)/.test(href)) {
      return (
        <a key={key++} href={href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      );
    }
    return <span key={key++}>{content}</span>;
  };
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1] && match[2]) nodes.push(link(match[1], match[2], true));
    else if (match[3] && match[4]) nodes.push(link(match[3], match[4], false));
    else if (match[5]) nodes.push(<strong key={key++}>{match[5]}</strong>);
    else if (match[6]) nodes.push(<s key={key++}>{match[6]}</s>);
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function renderMarkdown(text: string, onNavigate: () => void, lang: Lang): ReactNode[] {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let paragraph: string[] = [];
  let key = 0;
  const flush = () => {
    if (paragraph.length) {
      blocks.push(<p key={key++}>{renderInline(paragraph.join(" "), onNavigate, lang)}</p>);
      paragraph = [];
    }
    if (list) {
      const items = list.items.map((item, index) => <li key={index}>{renderInline(item, onNavigate, lang)}</li>);
      blocks.push(list.ordered ? <ol key={key++}>{items}</ol> : <ul key={key++}>{items}</ul>);
      list = null;
    }
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (!line) {
      flush();
    } else if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (paragraph.length || (list && list.ordered !== ordered)) flush();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet || numbered)![1]!);
    } else {
      if (list) flush();
      paragraph.push(line.replace(/^#+\s*/, ""));
    }
  }
  flush();
  return blocks;
}

/* ---------- the widget ---------- */

export function Chat() {
  const lang = useLang();
  const t = TEXT[lang];
  const [open, setOpen] = useState(false);
  // On a phone the panel opens small, so the page stays in view; the visitor can make it tall.
  const [tall, setTall] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: t.greeting }]);
  const { me } = useAccount();
  const suggestions = me ? t.suggestionsFor[me.role] || t.suggestions : t.suggestions;

  // A signed-in person is greeted by name, as long as the conversation has not started yet.
  useEffect(() => {
    const greeting = me ? t.greetingFor(firstNameOf(me.name), me.role) : t.greeting;
    setMessages((current) => (current.length === 1 && current[0]!.role === "assistant" ? [{ role: "assistant", content: greeting }] : current));
  }, [me, t]);
  const [pending, setPending] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [draft, setDraft] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const messagesRef = useRef(messages);
  const pendingRef = useRef(false);
  const conversationRef = useRef("");

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Past the top of the page the button folds to its round mark (see .fab[data-folded]), so its label
  // never covers what the visitor is reading.
  useEffect(() => {
    let frame = 0;
    const fold = () => {
      frame = 0;
      fabRef.current?.toggleAttribute("data-folded", window.scrollY > 240);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(fold);
    };
    fold();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const send = useCallback(async (text: string) => {
    const question = text.trim().slice(0, 600);
    if (!question || pendingRef.current) return;
    const history = [...messagesRef.current.filter((message) => !message.error), { role: "user" as const, content: question }];
    messagesRef.current = history;
    setMessages((current) => [...current, { role: "user", content: question }]);
    setDraft("");
    setPending(true);
    pendingRef.current = true;
    let reply: Message;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The greeting is ours, not the model's, so it is left out of the history.
        body: JSON.stringify({ messages: history.slice(1).slice(-8), conversation: (conversationRef.current ||= newId()), lang, currency: pickedCurrency() ?? undefined }),
      });
      track("chat_message");
      if (response.status === 429) {
        reply = { role: "assistant", content: t.busy, error: true };
      } else if (!response.ok) {
        throw new Error(String(response.status));
      } else {
        const data = (await response.json()) as { reply?: string; mode?: string };
        if (!data.reply) throw new Error("empty");
        reply = { role: "assistant", content: data.reply };
        setMode(data.mode === "ai" ? "ai" : "quick");
      }
    } catch {
      reply = { role: "assistant", content: t.offline, error: true };
    }
    setMessages((current) => [...current, reply]);
    setPending(false);
    pendingRef.current = false;
  }, [t.busy, t.offline, lang]);

  // Other parts of the page (the demo block on the chatbot page) can open the assistant.
  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      const question = (event as CustomEvent<{ question?: string }>).detail?.question;
      if (question) void send(question);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [send]);

  useEffect(() => {
    document.documentElement.classList.toggle("chat-open", open);
    if (!open) return;
    track("chat_open");
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      fabRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // On a phone the on-screen keyboard covers the bottom of the screen without resizing the page.
  // The panel follows the part that is still visible, so the input never ends up under the keyboard.
  useEffect(() => {
    const panel = panelRef.current;
    const view = window.visualViewport;
    if (!open || !panel || !view) return;
    const fit = () => {
      const covered = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      panel.style.setProperty("--kb", `${Math.round(covered)}px`);
      panel.style.setProperty("--vvh", `${Math.round(view.height)}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      panel.style.removeProperty("--kb");
      panel.style.removeProperty("--vvh");
    };
  }, [open]);

  // Keep the newest message in view: the top of a reply, so long answers are read from the start.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const lastChild = log.lastElementChild as HTMLElement | null;
    if (!lastChild) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lastMessage = messages[messages.length - 1];
    const top = pending || lastMessage?.role === "user" ? log.scrollHeight : lastChild.offsetTop - 12;
    log.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [messages, pending, open, tall]);

  const closeOnSmallScreens = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  const whatsapp = whatsappLink(lang);
  const asked = messages.some((message) => message.role === "user");

  return (
    <>
      <button ref={fabRef} type="button" className="fab" aria-expanded={open} aria-controls="assistant" onClick={() => setOpen((value) => !value)}>
        <FabRing />
        <span className="fab-logo">
          <Icon name="chat" />
        </span>
        <span className="fab-text">
          <span className="fab-title">Quartermaster</span>
          <span className="fab-sub">{t.fabSub}</span>
        </span>
      </button>

      <section ref={panelRef} className={tall ? "chat is-tall" : "chat"} id="assistant" role="dialog" aria-labelledby="assistant-title" hidden={!open}>
        <header className="chat-head">
          <span className="chat-logo">
            <Icon name="chat" />
          </span>
          <div className="chat-id">
            <p className="chat-title" id="assistant-title">
              Quartermaster
            </p>
            <p className="chat-mode" data-mode={mode}>
              {t.modes[mode]}
            </p>
          </div>
          {whatsapp ? (
            <a className="chat-close" href={whatsapp} target="_blank" rel="noopener" aria-label={t.person} title={t.person}>
              <Icon name="whatsapp" />
            </a>
          ) : null}
          <button type="button" className="chat-close chat-size" aria-label={tall ? t.shrink : t.grow} aria-pressed={tall} onClick={() => setTall((value) => !value)}>
            <Icon name={tall ? "shrink" : "expand"} />
          </button>
          <button
            type="button"
            className="chat-close"
            aria-label={t.close}
            onClick={() => {
              setOpen(false);
              fabRef.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="chat-log" ref={logRef} aria-live="polite">
          {messages.map((message, index) => (
            <div key={index} className={`msg ${message.role === "user" ? "msg-user" : "msg-bot"}${message.error ? " msg-err" : ""}`}>
              {message.role === "user" ? message.content : renderMarkdown(message.content, closeOnSmallScreens, lang)}
            </div>
          ))}
          {pending ? (
            <div className="msg msg-bot typing" role="status" aria-label={t.typing}>
              <i />
              <i />
              <i />
            </div>
          ) : null}
        </div>

        {!asked ? (
          <div className="chat-chips">
            {suggestions.map((suggestion) => (
              <button key={suggestion} type="button" className="chip" onClick={() => void send(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}

        <form
          className="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
        >
          <label className="sr" htmlFor="assistant-input">
            {t.question}
          </label>
          <textarea
            id="assistant-input"
            ref={inputRef}
            rows={1}
            maxLength={600}
            autoComplete="off"
            placeholder={t.placeholder}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              event.target.style.height = "auto";
              event.target.style.height = `${Math.min(event.target.scrollHeight, 112)}px`;
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                void send(draft);
              }
            }}
          />
          <button type="submit" className="chat-send" aria-label={t.send} disabled={pending || !draft.trim()}>
            <Icon name="send" />
          </button>
        </form>
        <p className="chat-note">
          <LegalText text={t.note} />
        </p>
      </section>
    </>
  );
}
