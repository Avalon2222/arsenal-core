"use client";

import { useEffect, useRef } from "react";
import { JOURNEY_TEXT, STAGES } from "@/content/journey";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import "./journey.css";

/**
 * Every stage written out, top to bottom, along a line that fills as the page is scrolled.
 * Without JavaScript the line simply stays grey; the text is all there.
 */
export function JourneyFlow() {
  const lang = useLang();
  const t = JOURNEY_TEXT[lang];
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const stages = Array.from(element.querySelectorAll<HTMLElement>(".jf-stage"));
    let frame = 0;
    const measure = () => {
      frame = 0;
      // The "reading line" sits a little below the middle of the window.
      const mark = window.innerHeight * 0.62;
      const box = element.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (mark - box.top - 26) / Math.max(1, box.height - 52)));
      element.style.setProperty("--p", progress.toFixed(4));
      for (const stage of stages) stage.classList.toggle("is-passed", stage.getBoundingClientRect().top + 26 <= mark);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol className="jf" ref={list}>
      <li className="jf-line" aria-hidden="true">
        <i />
      </li>
      {STAGES.map((stage, index) => (
        <li key={stage.id} className="jf-stage reveal" id={`stage-${stage.id}`}>
          <span className="jf-node" aria-hidden="true">
            <Icon name={stage.icon} />
          </span>
          <article className="jf-card">
            <div className="jf-top">
              <p>
                {stage.name[lang]} <span>{stage.when[lang]}</span>
              </p>
              <span className="jf-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3>{stage.title[lang]}</h3>
            <p className="jf-text">{stage.text[lang]}</p>
            <div className="jf-cols">
              {(["you", "we", "get"] as const).map((side) => (
                <div key={side} className={`jf-col jf-col-${side}`}>
                  <p className="jf-col-head">{t[side]}</p>
                  <ul>
                    {stage[side].map((line) => (
                      <li key={line.en}>
                        <Icon name={side === "get" ? "check" : "arrow"} />
                        {line[lang]}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <ul className="jf-facts">
              {stage.facts.map((fact) => (
                <li key={fact.en}>{fact[lang]}</li>
              ))}
            </ul>
          </article>
        </li>
      ))}
    </ol>
  );
}
