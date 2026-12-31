"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { JOURNEY_TEXT, STAGES } from "@/content/journey";
import { localize } from "@/lib/i18n";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { Link } from "../Link";
import "./journey.css";

const TURN_MS = 6500;

/**
 * The six stages as one interactive line: pick a stage and its panel shows what you do, what we do
 * and what you hold at the end. It walks through the stages by itself while it is on screen, and
 * stops for good the moment someone takes over.
 */
export function Journey({ briefHref = "/brief", flowHref = "/how-it-works" }: { briefHref?: string; flowHref?: string | null }) {
  const lang = useLang();
  const t = JOURNEY_TEXT[lang];
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const last = STAGES.length - 1;

  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(Boolean(entry?.isIntersecting)), { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Read after mounting, so the server and the browser draw the same first frame.
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
  }, []);
  const playing = auto && seen && !still;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setAt((value) => (value >= last ? 0 : value + 1)), TURN_MS);
    return () => window.clearTimeout(timer);
  }, [playing, at, last]);

  const go = useCallback(
    (index: number, focus = false) => {
      const next = Math.max(0, Math.min(last, index));
      setAuto(false);
      setAt(next);
      if (focus) tabs.current[next]?.focus();
    },
    [last],
  );

  // A swipe across the panel moves one stage, like turning a page.
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const stage = STAGES[at]!;
  return (
    // The fade-in class is added by a script, so it sits on a wrapper whose class never changes.
    <div className="reveal" ref={root}>
      <div className={`jr${playing ? " is-playing" : ""}`} style={{ "--at": at, "--turn": `${TURN_MS}ms` } as React.CSSProperties}>
        <div className="jr-rail" role="tablist" aria-label={lang === "id" ? "Tahap proyek" : "Project stages"}>
          <span className="jr-track" aria-hidden="true">
            <i />
          </span>
          {STAGES.map((item, index) => (
            <button
              key={item.id}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`jr-tab-${item.id}`}
              aria-selected={index === at}
              aria-controls={`jr-panel-${item.id}`}
              tabIndex={index === at ? 0 : -1}
              className={`jr-stop${index === at ? " is-on" : index < at ? " is-done" : ""}`}
              onClick={() => go(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  event.preventDefault();
                  go(index === last ? 0 : index + 1, true);
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  event.preventDefault();
                  go(index === 0 ? last : index - 1, true);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  go(0, true);
                } else if (event.key === "End") {
                  event.preventDefault();
                  go(last, true);
                }
              }}
            >
              <span className="jr-node">
                <Icon name={index < at ? "check" : item.icon} />
              </span>
              <span className="jr-name">{item.name[lang]}</span>
              <span className="jr-when">{item.when[lang]}</span>
            </button>
          ))}
        </div>

        <p className="jr-now" aria-hidden="true">
          {t.stage} {at + 1} {t.of} {STAGES.length} · <b>{stage.name[lang]}</b> · {stage.when[lang]}
        </p>

        <div
          className="jr-panels"
          onPointerDown={(event) => {
            swipe.current = event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null;
          }}
          onPointerUp={(event) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from) return;
            const dx = event.clientX - from.x;
            const dy = event.clientY - from.y;
            if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) go(at + (dx < 0 ? 1 : -1));
          }}
        >
          {STAGES.map((item, index) => {
            const on = index === at;
            return (
              <div key={item.id} role="tabpanel" id={`jr-panel-${item.id}`} aria-labelledby={`jr-tab-${item.id}`} className={`jr-panel${on ? " is-on" : ""}`} aria-hidden={!on} inert={!on}>
                <div className="jr-lead">
                  <span className="jr-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="jr-kicker">
                    {item.name[lang]} <span>{item.when[lang]}</span>
                  </p>
                  <h3>{item.title[lang]}</h3>
                  <p className="jr-text">{item.text[lang]}</p>
                  <ul className="jr-facts">
                    {item.facts.map((fact) => (
                      <li key={fact.en}>{fact[lang]}</li>
                    ))}
                  </ul>
                </div>
                <div className="jr-cols">
                  {(["you", "we", "get"] as const).map((side) => (
                    <div key={side} className={`jr-col jr-col-${side}`}>
                      <p className="jr-col-head">{t[side]}</p>
                      <ul>
                        {item[side].map((line) => (
                          <li key={line.en}>
                            <Icon name={side === "get" ? "check" : "arrow"} />
                            {line[lang]}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="jr-foot">
          <div className="jr-nav">
            <button type="button" className="jr-arrow jr-arrow-prev" onClick={() => go(at - 1)} disabled={at === 0} aria-label={t.prev}>
              <Icon name="arrow" />
            </button>
            <button type="button" className="jr-arrow" onClick={() => go(at + 1)} disabled={at === last} aria-label={t.next}>
              <Icon name="arrow" />
            </button>
            {still ? null : (
              <button type="button" className="jr-auto" onClick={() => setAuto((value) => !value)} aria-pressed={auto}>
                <Icon name={auto ? "minus" : "play"} />
                {auto ? t.pause : t.play}
              </button>
            )}
          </div>
          <div className="jr-cta">
            {flowHref ? (
              <Link className="btn" href={localize(lang, flowHref)}>
                {t.full}
              </Link>
            ) : null}
            <Link className="btn btn-primary" href={localize(lang, briefHref)}>
              {t.start}
              <Icon name="arrow" className="ic-move" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
