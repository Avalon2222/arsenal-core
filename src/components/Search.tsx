"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { localize, stripLang } from "@/lib/i18n";
import { track } from "@/lib/track";
import type { Lang } from "@/lib/i18n";
import { rememberLang } from "@/lib/langPref";
import { groupLabel, QUICK_PICKS, searchIndex } from "@/lib/search/index";
import type { SearchEntry } from "@/lib/search/index";
import { landOn, rememberLanding, takeLanding } from "@/lib/search/land";
import { normalize, queryWords, rank, wantsAi } from "@/lib/search/match";
import type { Match } from "@/lib/search/match";
import { openAssistant } from "./Chat";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

const OPEN_EVENT = "adfa:search";
const RECENT_KEY = "adfa.search.recent";
const RECENT_MAX = 5;
const AI_DELAY_MS = 550;
const MAX_QUERY = 200;

const TEXT = {
  en: {
    button: "Search",
    open: "Search the site",
    dialog: "Site search",
    placeholder: "Search pages, projects, services…",
    clear: "Clear",
    recent: "Recent",
    quick: "Quick picks",
    projects: "Projects",
    ai: "AI suggests",
    thinking: "The AI is reading your search…",
    empty: (q: string) => `Nothing on the site matches “${q}”.`,
    ask: (q: string) => `Ask the Quartermaster about “${q}”`,
    askSub: "The assistant answers in full sentences",
    demo: "Open the live demo",
    results: (n: number) => `${n} ${n === 1 ? "result" : "results"}`,
    navigate: "move",
    openKey: "open",
    demoKey: "demo",
    close: "close",
    aiOn: "AI on",
  },
  id: {
    button: "Cari",
    open: "Cari di situs ini",
    dialog: "Pencarian situs",
    placeholder: "Cari halaman, proyek, layanan…",
    clear: "Hapus",
    recent: "Terakhir dibuka",
    quick: "Pilihan cepat",
    projects: "Proyek",
    ai: "Saran AI",
    thinking: "AI sedang membaca pencarian Anda…",
    empty: (q: string) => `Tidak ada yang cocok dengan “${q}” di situs ini.`,
    ask: (q: string) => `Tanya Quartermaster soal “${q}”`,
    askSub: "Asisten yang menjawab dengan kalimat lengkap",
    demo: "Buka demo live",
    results: (n: number) => `${n} hasil`,
    navigate: "pindah",
    openKey: "buka",
    demoKey: "demo",
    close: "tutup",
    aiOn: "AI aktif",
  },
} satisfies Record<Lang, unknown>;

/** Opens the search from anywhere on the page. */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function isMac(): boolean {
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/* ---------- the button in the header ---------- */

export function SearchButton() {
  const t = TEXT[useLang()];
  const [key, setKey] = useState("");
  useEffect(() => {
    // Phones have no keyboard shortcut worth showing.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setKey(isMac() ? "⌘K" : "Ctrl K");
  }, []);
  return (
    <button type="button" className="top-search" aria-label={t.open} onClick={openSearch}>
      <Icon name="search" />
      <span className="top-search-label">{t.button}</span>
      {key ? <kbd aria-hidden="true">{key}</kbd> : null}
    </button>
  );
}

/* ---------- helpers ---------- */

type Item = { key: string; entry: SearchEntry; kind: "recent" | "quick" | "project" | "local" | "ai" | "ask"; why?: string };
type AiState = { status: "idle" | "thinking" | "done" | "off"; query: string; picks: { id: string; why: string }[]; answer: string };

const AI_IDLE: AiState = { status: "idle", query: "", picks: [], answer: "" };

function readRecent(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function writeRecent(ids: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, RECENT_MAX)));
  } catch {
    /* private mode */
  }
}

/** The title with the typed words marked. */
function highlight(title: string, query: string): ReactNode {
  const words = queryWords(query).filter((word) => word.length >= 2);
  if (!words.length) return title;
  const pattern = new RegExp(`(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  const parts = title.split(pattern);
  if (parts.length === 1) return title;
  return parts.map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}

/* ---------- the palette ---------- */

export function SearchPalette() {
  const lang = useLang();
  const t = TEXT[lang];
  const router = useRouter();
  const rawPath = usePathname() || "/";
  const pathname = stripLang(rawPath);
  const index = useMemo(() => searchIndex(lang), [lang]);
  const byId = useMemo(() => new Map(index.map((entry) => [entry.id, entry])), [index]);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [ai, setAi] = useState<AiState>(AI_IDLE);
  const aiOff = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const trimmed = query.trim();
  const local: Match[] = useMemo(() => (trimmed ? rank(index, trimmed, 9) : []), [index, trimmed]);
  const aiLive = ai.status === "done" && ai.query === normalize(trimmed);

  const items: Item[] = useMemo(() => {
    const list: Item[] = [];
    if (!trimmed) {
      for (const id of recent) {
        const entry = byId.get(id);
        if (entry) list.push({ key: `recent:${id}`, entry, kind: "recent" });
      }
      for (const id of QUICK_PICKS) {
        const entry = byId.get(id);
        if (entry && !recent.includes(id)) list.push({ key: `quick:${id}`, entry, kind: "quick" });
      }
      for (const entry of index.filter((item) => item.group === "project").slice(0, 4)) {
        if (!recent.includes(entry.id)) list.push({ key: `project:${entry.id}`, entry, kind: "project" });
      }
      return list;
    }
    const shown = new Set<string>();
    if (aiLive) {
      for (const pick of ai.picks) {
        const entry = byId.get(pick.id);
        if (!entry || shown.has(entry.id)) continue;
        shown.add(entry.id);
        list.push({ key: `ai:${entry.id}`, entry, kind: "ai", why: pick.why });
      }
    }
    for (const match of local) {
      if (shown.has(match.entry.id)) continue;
      shown.add(match.entry.id);
      list.push({ key: `local:${match.entry.id}`, entry: match.entry, kind: "local" });
    }
    const chat = byId.get("action:chat");
    if (chat && !shown.has(chat.id)) list.push({ key: "ask", entry: chat, kind: "ask" });
    return list;
  }, [trimmed, recent, byId, index, aiLive, ai.picks, local]);

  const close = useCallback(() => {
    setOpen(false);
    const opener = openerRef.current;
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }, []);

  // Open on the header button, ⌘K / Ctrl K, or "/" when nothing else has the keyboard.
  useEffect(() => {
    const onOpen = () => {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery("");
      setActive(0);
      setAi(AI_IDLE);
      setRecent(readRecent());
      setOpen(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else onOpen();
        return;
      }
      if (open || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      onOpen();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // While open: the page behind does not scroll, Escape closes, the input has the keyboard.
  useEffect(() => {
    document.documentElement.classList.toggle("search-open", open);
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus({ preventScroll: true });
    // The keyboard of a phone covers part of the page without changing its height, so the list asks how much is left.
    const view = window.visualViewport;
    const fit = () => rootRef.current?.style.setProperty("--view", `${Math.round(view?.height ?? window.innerHeight)}px`);
    fit();
    view?.addEventListener("resize", fit);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      view?.removeEventListener("resize", fit);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // The AI reads a query the local matcher is unsure about, after a short pause in typing.
  useEffect(() => {
    if (!open || !trimmed || aiOff.current || !wantsAi(trimmed, local)) {
      setAi((current) => (current.status === "thinking" ? AI_IDLE : current));
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setAi({ status: "thinking", query: normalize(trimmed), picks: [], answer: "" });
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: trimmed, lang }),
          signal: controller.signal,
        });
        if (response.status === 503) aiOff.current = true;
        if (!response.ok) throw new Error(String(response.status));
        const data = (await response.json()) as { picks?: { id: string; why: string }[]; answer?: string };
        setAi({ status: "done", query: normalize(trimmed), picks: Array.isArray(data.picks) ? data.picks : [], answer: typeof data.answer === "string" ? data.answer : "" });
      } catch (error) {
        if ((error as Error).name !== "AbortError") setAi(AI_IDLE);
      }
    }, AI_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, trimmed, lang, local]);

  // Keep the chosen row in view.
  useEffect(() => {
    const row = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    row?.scrollIntoView({ block: "nearest" });
  }, [active, items]);

  // After a page change started by the search, finish the journey on the new page.
  useEffect(() => {
    const id = takeLanding();
    if (!id) return;
    let tries = 0;
    const attempt = () => {
      if (landOn(id) || tries++ > 25) return;
      window.setTimeout(attempt, 80);
    };
    attempt();
  }, [rawPath]);

  const remember = (id: string) => {
    const next = [id, ...readRecent().filter((item) => item !== id)];
    writeRecent(next);
    setRecent(next.slice(0, RECENT_MAX));
  };

  const go = (item: Item, demo = false) => {
    const { entry } = item;
    remember(entry.id);
    if (trimmed) track("search", trimmed.slice(0, 80), { picked: entry.id, kind: item.kind, demo });
    close();
    if (demo && entry.live) {
      window.open(entry.live, "_blank", "noopener,noreferrer");
      return;
    }
    if (entry.action === "chat") {
      openAssistant(item.kind === "ask" ? trimmed : undefined);
      return;
    }
    if (entry.action === "lang") {
      const other: Lang = lang === "id" ? "en" : "id";
      rememberLang(other);
      router.push(localize(other, pathname));
      return;
    }
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
      return;
    }
    const [path, hash = ""] = entry.href.split("#");
    if (stripLang(path || "/") === pathname) {
      // Same page: glide to the spot.
      if (!landOn(hash)) landOn("");
      const url = hash ? `#${hash}` : `${rawPath}`;
      if (`${window.location.pathname}${window.location.hash}` !== `${window.location.pathname}${hash ? `#${hash}` : ""}`) window.history.pushState(window.history.state, "", url);
      return;
    }
    // Another page: open it at the top and glide down once it is there.
    if (hash) rememberLanding(hash);
    router.push(localize(lang, path || "/"));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const count = items.length;
    if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey)) {
      event.preventDefault();
      if (count) setActive((value) => (value + 1) % count);
    } else if (event.key === "ArrowUp" || (event.key === "Tab" && event.shiftKey)) {
      event.preventDefault();
      if (count) setActive((value) => (value - 1 + count) % count);
    } else if (event.key === "Home" && count) {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End" && count) {
      event.preventDefault();
      setActive(count - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = items[active];
      if (item) go(item, event.shiftKey || event.metaKey || event.ctrlKey);
    }
  };

  const current = Math.min(active, Math.max(0, items.length - 1));
  const thinking = ai.status === "thinking" && ai.query === normalize(trimmed);

  const label = (item: Item) => {
    if (item.kind === "recent") return t.recent;
    if (item.kind === "ai") return t.ai;
    return groupLabel(lang, item.entry.group);
  };

  let lastHeader = "";
  const rows: ReactNode[] = [];
  items.forEach((item, position) => {
    const header = !trimmed ? (item.kind === "recent" ? t.recent : item.kind === "quick" ? t.quick : t.projects) : item.kind === "ai" ? t.ai : item.kind === "ask" ? "" : "";
    if (header && header !== lastHeader) {
      rows.push(
        <p key={`h:${header}`} className="pal-group" role="presentation">
          {header}
        </p>,
      );
      lastHeader = header;
    }
    const selected = position === current;
    const isAsk = item.kind === "ask";
    rows.push(
      <div
        key={item.key}
        id={`pal-opt-${position}`}
        role="option"
        aria-selected={selected}
        data-index={position}
        className={`pal-item${isAsk ? " pal-ask" : ""}${item.kind === "ai" ? " pal-from-ai" : ""}`}
        onMouseMove={() => active !== position && setActive(position)}
        onClick={() => go(item)}
      >
        <span className="pal-ic">
          <Icon name={item.kind === "ai" ? "spark" : item.entry.icon} />
        </span>
        <span className="pal-text">
          <span className="pal-title">{isAsk ? t.ask(trimmed) : highlight(item.entry.title, trimmed)}</span>
          <span className="pal-sub">{isAsk ? t.askSub : item.why || item.entry.subtitle}</span>
        </span>
        {item.entry.live ? (
          <button
            type="button"
            className="pal-live"
            tabIndex={-1}
            aria-label={`${t.demo}: ${item.entry.title}`}
            onClick={(event) => {
              event.stopPropagation();
              go(item, true);
            }}
          >
            {t.demoKey}
            <Icon name="arrow-up" />
          </button>
        ) : (
          <span className="pal-tag">{isAsk ? "" : label(item)}</span>
        )}
      </div>,
    );
  });

  if (!open) return null;

  return (
    <div className="pal-root" ref={rootRef}>
      <div className="pal-backdrop" onClick={close} />
      <div className="pal" role="dialog" aria-modal="true" aria-label={t.dialog}>
        <div className="pal-head">
          <Icon name="search" className="pal-search-ic" />
          <input
            ref={inputRef}
            className="pal-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={items.length ? `pal-opt-${current}` : undefined}
            aria-autocomplete="list"
            aria-label={t.dialog}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            maxLength={MAX_QUERY}
            placeholder={t.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          {query ? (
            <button
              type="button"
              className="pal-clear"
              aria-label={t.clear}
              onClick={() => {
                setQuery("");
                setActive(0);
                inputRef.current?.focus();
              }}
            >
              <Icon name="close" />
            </button>
          ) : null}
          <button type="button" className="pal-esc" onClick={close}>
            <span className="pal-esc-key">esc</span>
            <span className="pal-esc-word">{t.close}</span>
          </button>
        </div>

        <div className="pal-body" id="pal-list" role="listbox" ref={listRef} aria-label={t.dialog}>
          {trimmed && (thinking || (aiLive && ai.answer)) ? (
            <div className={`pal-ai${thinking ? " is-thinking" : ""}`} aria-live="polite">
              <Icon name="spark" />
              <span>{thinking ? t.thinking : ai.answer}</span>
            </div>
          ) : null}
          {trimmed && !local.length && !(aiLive && ai.picks.length) && !thinking ? <p className="pal-empty">{t.empty(trimmed)}</p> : null}
          {rows}
        </div>

        <p className="sr" role="status">
          {trimmed ? t.results(items.length) : ""}
        </p>

        <div className="pal-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t.navigate}
          </span>
          <span>
            <kbd>↵</kbd> {t.openKey}
          </span>
          <span className="pal-foot-demo">
            <kbd>⇧</kbd>
            <kbd>↵</kbd> {t.demoKey}
          </span>
          <span>
            <kbd>esc</kbd> {t.close}
          </span>
          {!aiOff.current ? (
            <span className="pal-foot-ai">
              <Icon name="spark" /> {t.aiOn}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
