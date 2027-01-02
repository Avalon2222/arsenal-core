"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { pickedCurrency } from "@/lib/currency";
import { localize } from "@/lib/i18n";
import { countPages, forgetChoices, forgetPages, readKept, setSetting, settings } from "@/lib/keep";
import { keptLang } from "@/lib/langPref";
import type { Setting, Settings } from "@/lib/privacy";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";
import { Link } from "./Link";
import "./cookies.css";

const TEXT = {
  en: {
    title: "Cookie settings",
    lead: "No advertising or tracking cookies here. You decide what the site keeps in your browser.",
    close: "Close",
    always: "Always on",
    signIn: ["Signing in", "Keeps you signed in. Only set when you log in."],
    rows: {
      choices: ["Your choices", "Language, currency, recent searches and your brief draft."],
      pages: ["Saved pages", "Pages you opened still open on a weak signal or offline."],
      statistics: ["Visit statistics", "Shows us which pages are useful. No cookies, no names."],
    } as Record<Setting, [string, string]>,
    kept: "Kept now:",
    language: { en: "English", id: "Indonesian" } as Record<string, string>,
    draft: "brief draft",
    searches: "recent searches",
    pageCount: (count: number) => `${count} ${count === 1 ? "page" : "pages"}`,
    asked: "Your browser already asks sites not to count you, and we follow that.",
    clear: "Delete all",
    cleared: "Deleted.",
    done: "Done",
    policy: "Privacy",
  },
  id: {
    title: "Pengaturan cookie",
    lead: "Tidak ada cookie iklan atau pelacak. Anda yang menentukan apa yang disimpan situs ini di browser Anda.",
    close: "Tutup",
    always: "Selalu aktif",
    signIn: ["Masuk akun", "Menjaga Anda tetap masuk. Dipasang hanya saat Anda masuk."],
    rows: {
      choices: ["Pilihan Anda", "Bahasa, mata uang, pencarian terakhir, dan draf brief."],
      pages: ["Halaman tersimpan", "Halaman yang pernah dibuka tetap terbuka saat sinyal lemah atau offline."],
      statistics: ["Statistik kunjungan", "Halaman mana yang berguna bagi pengunjung. Tanpa cookie, tanpa nama."],
    } as Record<Setting, [string, string]>,
    kept: "Tersimpan:",
    language: { en: "Bahasa Inggris", id: "Bahasa Indonesia" } as Record<string, string>,
    draft: "draf brief",
    searches: "pencarian terakhir",
    pageCount: (count: number) => `${count} halaman`,
    asked: "Browser Anda sudah meminta agar tidak dihitung, dan kami mengikutinya.",
    clear: "Hapus semua",
    cleared: "Sudah dihapus.",
    done: "Selesai",
    policy: "Privasi",
  },
};

const ROWS: Setting[] = ["choices", "pages", "statistics"];

/** The browser's own "do not track" signals, which the statistics already follow. */
function askedNotToCount(): boolean {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return browser.globalPrivacyControl === true || browser.doNotTrack === "1";
}

export function CookieSettings({ onClose }: { onClose: () => void }) {
  const lang = useLang();
  const t = TEXT[lang];
  const uid = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const pressed = useRef(false);
  const [now, setNow] = useState<Settings>(settings);
  const [pages, setPages] = useState(0);
  const [cleared, setCleared] = useState(false);
  const asked = askedNotToCount();
  const canSave = "serviceWorker" in navigator && "caches" in window;

  const count = useCallback(() => void countPages().then(setPages, () => setPages(0)), []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    dialog.focus({ preventScroll: true });
    count();
    return () => {
      document.documentElement.style.overflow = overflow;
      if (dialog.open) dialog.close();
      back?.focus({ preventScroll: true });
    };
  }, [count]);

  const flip = async (name: Setting) => {
    const on = !now[name];
    setNow({ ...now, [name]: on });
    setCleared(false);
    await setSetting(name, on).catch(() => undefined);
    setNow(settings());
    count();
  };
  const clear = async () => {
    forgetChoices();
    await forgetPages().catch(() => undefined);
    count();
    setCleared(true);
  };

  /** What is stored at this moment, in words. */
  const keptNow = (name: Setting): string => {
    if (name === "statistics" || !now[name]) return "";
    let things: string[];
    if (name === "pages") things = pages ? [t.pageCount(pages)] : [];
    else {
      const language = keptLang();
      things = [
        language ? t.language[language] || "" : "",
        readKept("adfa.currency") ? pickedCurrency() || "" : "",
        readKept("adfa.brief.draft") ? t.draft : "",
        readKept("adfa.search.recent") ? t.searches : "",
      ].filter(Boolean);
    }
    return things.length ? `${t.kept} ${things.join(", ")}.` : "";
  };

  return (
    <dialog
      ref={ref}
      className="ck"
      tabIndex={-1}
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-lead`}
      onClose={onClose}
      onPointerDown={(event) => {
        pressed.current = event.target === ref.current;
      }}
      onClick={(event) => event.target === ref.current && pressed.current && onClose()}
    >
      <div className="ck-body">
        <header className="ck-head">
          <h2 id={`${uid}-title`}>{t.title}</h2>
          <button type="button" className="ck-close" aria-label={t.close} onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="ck-scroll">
          <p id={`${uid}-lead`} className="ck-lead">
            {t.lead}
          </p>
          <ul className="ck-rows">
            <li>
              <div>
                <h3>{t.signIn[0]}</h3>
                <p>{t.signIn[1]}</p>
              </div>
              <span className="ck-always">{t.always}</span>
            </li>
            {ROWS.map((name) => {
              const blocked = (name === "statistics" && asked) || (name === "pages" && !canSave);
              const on = now[name] && !blocked;
              const note = name === "statistics" && asked ? t.asked : keptNow(name);
              return (
                <li key={name}>
                  <div>
                    <h3 id={`${uid}-${name}`}>{t.rows[name][0]}</h3>
                    <p id={`${uid}-${name}-text`}>{t.rows[name][1]}</p>
                    {note ? <p className="ck-kept">{note}</p> : null}
                  </div>
                  <button type="button" role="switch" className="ck-switch" aria-checked={on} aria-labelledby={`${uid}-${name}`} aria-describedby={`${uid}-${name}-text`} disabled={blocked} onClick={() => flip(name)}>
                    <i aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <footer className="ck-foot">
          <button type="button" className="btn btn-sm btn-primary" onClick={onClose}>
            {t.done}
          </button>
          <button type="button" className="btn btn-sm" onClick={clear}>
            {t.clear}
          </button>
          <p role="status">{cleared ? t.cleared : <Link href={`${localize(lang, "/privacy")}#cookies`} onClick={onClose}>{t.policy}</Link>}</p>
        </footer>
      </div>
    </dialog>
  );
}
