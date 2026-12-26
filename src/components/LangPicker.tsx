"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { localize, stripLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { markPickerSeen, pickerNeeded, rememberLang } from "@/lib/langPref";
import { useLang } from "./LangProvider";

/** How long the page settles before the card slides in. */
const DELAY_MS = 900;

/** `short` is the name on a phone, where the card is a single slim row. */
const OPTIONS: { lang: Lang; name: string; short: string }[] = [
  { lang: "en", name: "English", short: "English" },
  { lang: "id", name: "Bahasa Indonesia", short: "Indonesia" },
];

const text = {
  en: { title: "Choose your language", hint: "You can switch anytime from the top bar.", close: "Close" },
  id: { title: "Pilih bahasa", hint: "Bisa diganti kapan saja dari bar atas.", close: "Tutup" },
};

/**
 * A small card on the first visit that asks for a language. English is the default:
 * closing the card or letting its timer run out keeps the site in English.
 */
export function LangPicker() {
  const lang = useLang();
  const router = useRouter();
  const pathname = stripLang(usePathname() || "/");
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const t = text[lang];

  useEffect(() => {
    if (!pickerNeeded()) return;
    const timer = window.setTimeout(() => {
      if (!pickerNeeded()) return;
      setMounted(true);
      // Two frames so the entry transition runs after the card is in the layout.
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const close = useCallback(() => {
    markPickerSeen();
    setShown(false);
    window.setTimeout(() => setMounted(false), 480);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("picker-open", shown);
    if (!shown) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown, close]);

  if (!mounted) return null;

  const choose = (next: Lang) => {
    rememberLang(next);
    close();
    if (next !== lang) router.push(`${localize(next, pathname)}${window.location.search}${window.location.hash}`, { scroll: false });
  };

  return (
    <div className={`picker${shown ? " show" : ""}`} role="group" aria-label="Language / Bahasa">
      <div className="picker-head">
        <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <p>
          {t.title} <span className="picker-alt">/ {lang === "id" ? "Language" : "Bahasa"}</span>
        </p>
        <button type="button" className="picker-close" onClick={close} aria-label={t.close}>
          <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="picker-opts">
        {OPTIONS.map((option) => (
          <button key={option.lang} type="button" lang={option.lang} aria-pressed={option.lang === lang} onClick={() => choose(option.lang)}>
            <svg className="ic check" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12 5 5 9-10" />
            </svg>
            <span className="picker-long">{option.name}</span>
            <span className="picker-short" aria-hidden="true">
              {option.short}
            </span>
          </button>
        ))}
      </div>
      <p className="picker-hint">{t.hint}</p>
      <span className="picker-time" aria-hidden="true">
        <i onAnimationEnd={close} />
      </span>
    </div>
  );
}
