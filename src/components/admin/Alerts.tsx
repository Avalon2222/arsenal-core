"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { localize, stripLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import type { Badges } from "./Shell";
import { adminText } from "./text";

const WATCHED = ["briefs", "whatsapp", "instagram"] as const;
type Watched = (typeof WATCHED)[number];
const ICONS: Record<Watched, string> = { briefs: "inbox", whatsapp: "whatsapp", instagram: "instagram" };

/**
 * Says so when something new waits for a founder: a small note in the corner, and the number of
 * waiting people in the title of the tab, for whoever has the dashboard open behind other work.
 */
export function Alerts({ lang, badges }: { lang: Lang; badges: Badges }) {
  const t = adminText[lang].toast;
  const pathname = stripLang(usePathname() || "/admin");
  const known = useRef(badges);
  const [note, setNote] = useState<{ kind: Watched; count: number } | null>(null);
  const waiting = WATCHED.reduce((sum, key) => sum + (badges[key] ?? 0), 0);
  const counts = WATCHED.map((key) => badges[key] ?? 0).join();

  useEffect(() => {
    const now = counts.split(",").map(Number);
    const fresh = WATCHED.map((kind, index) => ({ kind, count: now[index]! - (known.current[kind] ?? 0) })).find((item) => item.count > 0 && pathname !== `/admin/${item.kind}`);
    known.current = Object.fromEntries(WATCHED.map((kind, index) => [kind, now[index]!]));
    if (fresh) setNote(fresh);
  }, [counts, pathname]);

  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => setNote(null), 9000);
    return () => window.clearTimeout(timer);
  }, [note]);

  // Next sets the title of each page a moment after the page itself, so it is watched rather than set once.
  useEffect(() => {
    const mark = () => {
      const plain = document.title.replace(/^\(\d+\) /, "");
      const wanted = waiting ? `(${waiting}) ${plain}` : plain;
      if (document.title !== wanted) document.title = wanted;
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [waiting]);

  return (
    <div className="alert-spot" role="status">
      {note ? (
        <p className="alert">
          <Icon name={ICONS[note.kind]} />
          <span>{t[note.kind](note.count)}</span>
          <Link href={localize(lang, `/admin/${note.kind}`)} onClick={() => setNote(null)}>
            {t.open}
          </Link>
          <button type="button" onClick={() => setNote(null)} aria-label={adminText[lang].close}>
            <Icon name="close" />
          </button>
        </p>
      ) : null}
    </div>
  );
}
