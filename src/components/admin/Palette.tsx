"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Bone, Bones } from "@/components/Bones";
import { Icon } from "@/components/Icon";
import { timeAgo } from "@/lib/format";
import type { Hit } from "@/lib/analytics/people";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { Modal } from "./Modal";
import { NAV } from "./Shell";
import { adminText } from "./text";

type Option = { id: string; icon: string; title: string; sub?: string; at?: string; href: string; group: string };

const HIT_ICONS: Record<Hit["kind"], string> = { client: "inbox", chat: "chat", whatsapp: "whatsapp", instagram: "instagram", user: "user" };
const hrefOf = (hit: Hit) =>
  hit.kind === "client" ? `/admin/briefs?client=${hit.id}` : hit.kind === "chat" ? `/admin/chat?c=${encodeURIComponent(hit.id)}` : hit.kind === "user" ? "/admin/users" : `/admin/${hit.kind}?chat=${hit.id}`;

/** One box that finds any client, conversation, account or page. Opens with ⌘K or Ctrl K. */
export function Palette({ open, onClose, lang }: { open: boolean; onClose: () => void; lang: Lang }) {
  return (
    <Modal open={open} onClose={onClose} label={adminText[lang].palette.button} kind="top">
      <Box lang={lang} onClose={onClose} />
    </Modal>
  );
}

function Box({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const t = adminText[lang];
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; hits: Hit[]; failed?: boolean }>({ query: "", hits: [] });
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const words = query.trim();
  const searching = words.length >= 2 && found.query !== words;

  useEffect(() => {
    if (words.length < 2) return;
    const stop = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/admin/search?q=${encodeURIComponent(words)}`, { signal: stop.signal });
        if (!response.ok) throw new Error(String(response.status));
        setFound({ query: words, hits: ((await response.json()) as { hits: Hit[] }).hits });
      } catch {
        if (!stop.signal.aborted) setFound({ query: words, hits: [], failed: true });
      }
    }, 180);
    return () => {
      window.clearTimeout(timer);
      stop.abort();
    };
  }, [words]);

  const options = useMemo<Option[]>(() => {
    const fits = (text: string) => !words || text.toLowerCase().includes(words.toLowerCase());
    const pages = NAV.flatMap((group) => group.items)
      .filter((item) => fits(t.nav[item.key]))
      .map((item) => ({ id: item.key, icon: item.icon, title: t.nav[item.key], href: item.href, group: t.palette.pages }));
    const actions = fits(t.palette.newClient) ? [{ id: "new", icon: "plus", title: t.palette.newClient, href: "/admin/briefs?add=1", group: t.palette.actions }] : [];
    const hits = words.length < 2 ? [] : found.hits.map((hit) => ({ id: `${hit.kind}-${hit.id}`, icon: HIT_ICONS[hit.kind], title: hit.title || t.palette.kinds[hit.kind], sub: hit.sub === hit.title ? t.palette.kinds[hit.kind] : hit.sub, at: hit.at, href: hrefOf(hit), group: t.palette.results }));
    return [...hits, ...actions, ...pages];
  }, [words, found, t]);
  const current = Math.min(active, Math.max(0, options.length - 1));

  const go = (option: Option | undefined) => {
    if (!option) return;
    onClose();
    router.push(localize(lang, option.href));
  };
  const move = (step: number) => {
    const next = (current + step + options.length) % Math.max(1, options.length);
    setActive(next);
    list.current?.querySelectorAll('[role="option"]')[next]?.scrollIntoView({ block: "nearest" });
  };
  return (
    <div className="palette">
      <label className="palette-field">
        <Icon name="search" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={options.length ? `${id}-${current}` : undefined}
          aria-label={t.palette.button}
          placeholder={t.palette.placeholder}
          value={query}
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              move(event.key === "ArrowDown" ? 1 : -1);
            } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!searching) go(options[current]);
            }
          }}
        />
        <button type="button" onClick={onClose} aria-label={t.close}>
          <Icon name="close" />
        </button>
        {searching ? <span className="palette-wait" aria-hidden="true" /> : null}
      </label>
      <div className="palette-list" id={`${id}-list`} role="listbox" aria-label={t.palette.results} ref={list}>
        {options.map((option, index) => (
          <div key={option.id} role="presentation">
            {option.group !== options[index - 1]?.group ? <p className="palette-group">{option.group}</p> : null}
            <div id={`${id}-${index}`} role="option" aria-selected={index === current} className="palette-item" onPointerMove={() => setActive(index)} onClick={() => go(option)}>
              <Icon name={option.icon} />
              <span>
                <b>{option.title}</b>
                {option.sub ? <small>{option.sub}</small> : null}
              </span>
              {option.at ? <time dateTime={option.at}>{timeAgo(option.at, lang)}</time> : null}
            </div>
          </div>
        ))}
        {searching && !found.hits.length ? (
          <Bones label={t.palette.searching}>
            {["46%", "62%"].map((wide) => (
              <div key={wide} className="palette-item">
                <Bone w={18} h={18} round />
                <span className="bone-stack">
                  <Bone w={wide} h={12} />
                </span>
              </div>
            ))}
          </Bones>
        ) : null}
        {searching ? null : words.length >= 2 && found.failed ? <p className="palette-note">{t.palette.failed}</p> : words && !options.length ? <p className="palette-note">{t.palette.none}</p> : null}
      </div>
      <p className="palette-keys">
        <kbd>↑</kbd> <kbd>↓</kbd> {t.palette.keys}
      </p>
    </div>
  );
}
