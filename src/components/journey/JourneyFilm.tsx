"use client";

import { useCallback, useRef, useState } from "react";
import { FILMS } from "@/content/film";
import { STAGES } from "@/content/journey";
import { site } from "@/content/site";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import "./journey.css";

const text = {
  en: {
    play: "Play the film",
    marks: "Jump to a stage",
    sound: "with sound",
    note: `Website shown in the film: Sela Coffee, a ${site.name} concept project.`,
    label: "The whole road from brief to live, as a short film",
  },
  id: {
    play: "Putar film",
    marks: "Lompat ke tahap",
    sound: "dengan suara",
    note: `Website di dalam film: Sela Coffee, proyek konsep ${site.name}.`,
    label: "Seluruh alur dari brief sampai live, dalam film singkat",
  },
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/**
 * The short film of the six stages, with a list of stages that jumps to the right second.
 * Nothing is downloaded until someone presses play, so the page stays light.
 */
export function JourneyFilm() {
  const lang = useLang();
  const t = text[lang];
  const film = FILMS[lang];
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [at, setAt] = useState(-1);

  const jump = useCallback((seconds: number) => {
    const element = video.current;
    if (!element) return;
    setStarted(true);
    const seek = () => {
      element.currentTime = seconds;
    };
    if (element.readyState >= 1) seek();
    else element.addEventListener("loadedmetadata", seek, { once: true });
    void element.play().catch(() => {});
  }, []);

  if (!film) return null;
  const marks = film.marks;
  const onTime = () => {
    const now = video.current?.currentTime ?? 0;
    let index = -1;
    marks.forEach((mark, i) => {
      if (now >= mark - 0.05) index = i;
    });
    setAt(index);
  };

  return (
    <div className="jv reveal">
      <div className="jv-frame">
        <video
          ref={video}
          poster={film.poster}
          preload="none"
          playsInline
          controls={started}
          aria-label={t.label}
          onPlay={() => setStarted(true)}
          onTimeUpdate={onTime}
        >
          <source src={film.src} type="video/mp4" />
        </video>
        {started ? null : (
          <button type="button" className="jv-play" onClick={() => jump(0)}>
            <span aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            {t.play}
            <small>
              {clock(film.seconds)} · {t.sound}
            </small>
          </button>
        )}
      </div>
      <div className="jv-side">
        <p className="jv-cap">{t.marks}</p>
        <ol className="jv-marks">
          {STAGES.map((stage, index) => (
            <li key={stage.id}>
              <button type="button" className={at === index ? "is-on" : undefined} aria-current={at === index ? "step" : undefined} onClick={() => jump(marks[index] ?? 0)}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <span>{stage.name[lang]}</span>
                <i>{clock(marks[index] ?? 0)}</i>
                <Icon name="arrow" />
              </button>
            </li>
          ))}
        </ol>
        <p className="jv-note">{t.note}</p>
      </div>
    </div>
  );
}
