"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { localize, stripLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { GOLD_STOPS, KEYSTONE_A_PATH, KEYSTONE_PATH } from "@/lib/keystone";
import { expectLanding } from "@/lib/landing";
import { gateDefault, markPickerSeen, pickerNeeded, rememberLang } from "@/lib/langPref";
import { useLang } from "./LangProvider";
import "./langpicker.css";

/** The page shows itself for a moment before the doors close in front of it. */
const DELAY_MS = 700;
/** How long the doors wait for a choice before they open by themselves. */
const WAIT_MS = 10_000;
/** The doors are open wide enough to walk through; the same times are in langpicker.css. */
const OPEN_MS = 950;
const SWITCH_MS = 640;

const DOORS: { lang: Lang; code: string; name: string; hello: string; enter: string }[] = [
  { lang: "en", code: "EN", name: "English", hello: "Welcome", enter: "Enter in English" },
  { lang: "id", code: "ID", name: "Indonesia", hello: "Selamat datang", enter: "Masuk dalam Bahasa Indonesia" },
];

const TEXT = {
  en: { title: "Choose your language", other: "Pilih bahasa", wait: "Opens in English in", unit: "s", spoken: "If you do not choose, the site opens in English after 10 seconds." },
  id: { title: "Pilih bahasa", other: "Choose your language", wait: "Terbuka dalam Bahasa Indonesia,", unit: " dtk", spoken: "Jika Anda tidak memilih, situs terbuka dalam Bahasa Indonesia setelah 10 detik." },
};

/** Both halves of the arch line, each from its foot up to the keystone. */
const LINES = ["M-54 36V0A54 54 0 0 1 0 -54", "M54 36V0A54 54 0 0 0 0 -54"];

/**
 * The first visit starts at a small gate: an arch with two doors, one for each language.
 * A gold line climbs the arch as the time runs; when it reaches the keystone, or on Escape or a
 * click beside the gate, the doors open by themselves: in Indonesian for a device set to Indonesian
 * or to an Indonesian time zone, and in the language of the page (English by default) for everyone else.
 */
export function LangPicker() {
  const lang = useLang();
  const router = useRouter();
  const pathname = stripLang(usePathname() || "/");
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [mounted, setMounted] = useState(false);
  const [peek, setPeek] = useState<Lang | null>(null);
  const [chosen, setChosen] = useState<Lang | null>(null);
  const [left, setLeft] = useState(WAIT_MS / 1000);
  /** The door that opens when nobody chooses. Known once the browser can be asked. */
  const [fallback, setFallback] = useState<Lang>(lang);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const peekRef = useRef<Lang | null>(null);
  const chosenRef = useRef<Lang | null>(null);
  const t = TEXT[fallback];

  const look = (next: Lang | null) => {
    peekRef.current = next;
    setPeek(next);
  };

  const choose = useCallback(
    (next: Lang, asked: boolean) => {
      if (chosenRef.current) return;
      chosenRef.current = next;
      setChosen(next);
      if (asked) rememberLang(next);
      else markPickerSeen();
      if (next === lang) {
        window.setTimeout(() => setMounted(false), OPEN_MS);
        return;
      }
      window.setTimeout(() => {
        const { search, hash } = window.location;
        // The other language is longer or shorter, so a section that was opened by its address is looked up again.
        const section = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
        const reading = section ? Math.abs(section.getBoundingClientRect().top) < window.innerHeight / 2 : false;
        if (section && reading) expectLanding(section.id);
        router.push(`${localize(next, pathname)}${search}${hash}`, { scroll: reading });
      }, SWITCH_MS);
      // The new page brings its own copy of this component; this only matters if it never arrives.
      window.setTimeout(() => setMounted(false), 6000);
    },
    [lang, pathname, router],
  );
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  }, [choose]);

  useEffect(() => {
    if (!pickerNeeded()) return;
    const timer = window.setTimeout(() => {
      if (!pickerNeeded()) return;
      setFallback(gateDefault(lang));
      setMounted(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [lang]);

  // The other language is fetched while the visitor is choosing, so its door opens onto a page that is ready.
  useEffect(() => {
    if (mounted) router.prefetch(localize(lang === "en" ? "id" : "en", pathname));
  }, [mounted, lang, pathname, router]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!mounted || !dialog) return;
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    dialog.focus({ preventScroll: true });

    // The clock only runs while the page is on screen and no door is being looked at.
    let spent = 0;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const passed = Math.min(100, now - last);
      last = now;
      if (chosenRef.current) return;
      if (!peekRef.current) spent = Math.min(WAIT_MS, spent + passed);
      dialog.style.setProperty("--burn", (spent / WAIT_MS).toFixed(4));
      setLeft(Math.ceil((WAIT_MS - spent) / 1000));
      if (spent >= WAIT_MS) {
        chooseRef.current(fallback, false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // The page behind keeps still without losing its scrollbar.
    const hold = (event: Event) => event.preventDefault();
    dialog.addEventListener("wheel", hold, { passive: false });
    dialog.addEventListener("touchmove", hold, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      dialog.removeEventListener("wheel", hold);
      dialog.removeEventListener("touchmove", hold);
      if (dialog.open) dialog.close();
      if (back && back !== document.body) back.focus({ preventScroll: true });
    };
  }, [mounted, fallback]);

  if (!mounted) return null;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    const doors = [...event.currentTarget.querySelectorAll<HTMLButtonElement>(".lp-door")];
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      doors[event.key === "ArrowLeft" ? 0 : 1]?.focus();
    } else if (event.target === event.currentTarget && [" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) {
      event.preventDefault();
    }
  };
  const onTilt = (event: ReactPointerEvent<HTMLDialogElement>) => {
    if (event.pointerType !== "mouse") return;
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    event.currentTarget.style.setProperty("--tx", `${(x * 9).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--ty", `${(y * -7).toFixed(2)}deg`);
  };

  const shownDoor = DOORS.find((door) => door.lang === (chosen ?? peek));

  return (
    <dialog
      ref={dialogRef}
      className="lp"
      tabIndex={-1}
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-wait`}
      data-chosen={chosen ?? undefined}
      data-switch={chosen !== null && chosen !== lang}
      onCancel={(event) => {
        event.preventDefault();
        choose(fallback, false);
      }}
      onClose={() => {
        if (!chosenRef.current) markPickerSeen();
        if (chosenRef.current === null || chosenRef.current === lang) setMounted(false);
      }}
      onKeyDown={onKeyDown}
      onPointerMove={onTilt}
    >
      <div className="lp-scrim" onClick={() => choose(fallback, false)} />
      <div className="lp-gate">
        <div className="lp-arch">
          <svg className="lp-frame" viewBox="-60 -60 120 96" aria-hidden="true">
            {LINES.map((d) => (
              <path key={d} className="lp-track" d={d} />
            ))}
            {LINES.map((d) => (
              <path key={d} className="lp-burn" d={d} pathLength={1} />
            ))}
          </svg>
          <div className="lp-light" aria-hidden="true" />
          {DOORS.map((door) => (
            <button
              key={door.lang}
              type="button"
              className={`lp-door lp-${door.lang}`}
              lang={door.lang}
              data-peek={peek === door.lang}
              data-default={door.lang === fallback}
              onPointerEnter={(event) => event.pointerType === "mouse" && look(door.lang)}
              onPointerLeave={(event) => event.pointerType === "mouse" && look(null)}
              onFocus={() => look(door.lang)}
              onBlur={() => look(null)}
              onClick={() => choose(door.lang, true)}
            >
              <span className="lp-code" aria-hidden="true">
                {door.code}
              </span>
              <b>{door.name}</b>
              <small>{door.hello}</small>
              <i aria-hidden="true" />
            </button>
          ))}
          <svg className="lp-key" viewBox="14 7 36 46" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
                {GOLD_STOPS.map((color, index) => (
                  <stop key={color} offset={index / 2} stopColor={color} />
                ))}
              </linearGradient>
            </defs>
            <path fill={`url(#${uid}-gold)`} d={KEYSTONE_PATH} />
            <path fill="#070a12" d={KEYSTONE_A_PATH} />
          </svg>
        </div>
        <div className="lp-sill" lang={fallback}>
          <h2 id={`${uid}-title`}>
            {t.title} <span lang={fallback === "en" ? "id" : "en"}>{t.other}</span>
          </h2>
          <p aria-hidden="true">
            {shownDoor ? (
              <span className="lp-enter">{shownDoor.enter}</span>
            ) : (
              <>
                {t.wait}{" "}
                <b>
                  {left}
                  {t.unit}
                </b>
              </>
            )}
          </p>
          <p id={`${uid}-wait`} className="lp-spoken">
            {t.spoken}
          </p>
        </div>
      </div>
    </dialog>
  );
}
