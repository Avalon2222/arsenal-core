"use client";

import { useEffect, useMemo, useState } from "react";
import { Bone, Bones } from "@/components/Bones";
import { Icon } from "@/components/Icon";
import type { Step, Visit } from "@/lib/analytics/people";
import { countryName, flagOf, formatDateTime, formatDuration } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { Modal } from "./Modal";
import { adminText } from "./text";
import { When } from "./When";

const STEP_ICONS: Record<string, string> = { view: "file", chat_open: "chat", chat_message: "chat", search: "search", search_empty: "search", brief_start: "inbox", brief_step: "inbox", brief_built: "inbox", brief_sent: "check", contact_view: "mail", demo_click: "browser", outbound: "arrow", lang_switch: "globe" };
const PAGE = 60;

/** Visit by visit, newest first. Opening one shows what that visitor did, step by step. */
export function VisitList({ visits, lang }: { visits: Visit[]; lang: Lang }) {
  const text = adminText[lang];
  const t = text.visits;
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(PAGE);
  const [open, setOpen] = useState<Visit | null>(null);
  const words = query.trim().toLowerCase();
  const placeOf = (visit: Visit) => (visit.city || visit.country ? [visit.city, countryName(visit.country, lang)].filter(Boolean).join(", ") : t.somewhere);
  const shown = useMemo(
    () => visits.filter((visit) => !words || [placeOf(visit), visit.source, visit.entry, visit.campaign, visit.browser, visit.os].some((value) => value.toLowerCase().includes(words))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visits, words, lang],
  );
  const marks = (visit: Visit) => [visit.demos ? t.demos(visit.demos) : "", visit.asked ? t.asked(visit.asked) : "", visit.sent ? t.sent : visit.contact ? t.contact : ""].filter(Boolean);
  return (
    <>
      <div className="toolbar">
        <label className="find">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            placeholder={t.find}
            aria-label={t.find}
            onChange={(event) => {
              setQuery(event.target.value);
              setCount(PAGE);
            }}
          />
        </label>
        <p className="note">{t.privacy}</p>
      </div>
      {shown.length ? (
        <ul className="visits">
          {shown.slice(0, count).map((visit) => (
            <li key={visit.code}>
              <button type="button" onClick={() => setOpen(visit)}>
                <span className="visit-flag" aria-hidden="true">
                  {flagOf(visit.country) || <Icon name="globe" />}
                </span>
                <span className="visit-who">
                  <b>{placeOf(visit)}</b>
                  <small>{[visit.source, visit.campaign, text.devices[visit.device as keyof typeof text.devices] ?? visit.device, visit.browser].filter(Boolean).join(" · ")}</small>
                </span>
                <span className="visit-marks">
                  {marks(visit).map((mark) => (
                    <span key={mark} className={`pill${mark === t.sent ? " pill-won" : ""}`}>
                      {mark}
                    </span>
                  ))}
                </span>
                <span className="visit-time">
                  <span>
                    {t.pages(visit.views)} · {formatDuration(visit.seconds, lang)}
                  </span>
                  {visit.online ? (
                    <small className="is-online">
                      <i /> {t.online}
                    </small>
                  ) : (
                    <small>
                      <When at={visit.lastAt} lang={lang} />
                    </small>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card-empty">{visits.length ? t.none : text.noData}</p>
      )}
      {shown.length > count ? (
        <button type="button" className="btn btn-sm more-btn" onClick={() => setCount(count + PAGE)}>
          {text.tasks.more(shown.length - count)}
        </button>
      ) : null}
      <Modal open={Boolean(open)} onClose={() => setOpen(null)} label={t.trail}>
        {open ? (
          <div className="drawer">
            <header className="drawer-head">
              <div>
                <h2>
                  {flagOf(open.country)} {placeOf(open)}
                </h2>
                <p>{[open.source, open.campaign, text.devices[open.device as keyof typeof text.devices] ?? open.device, open.browser, open.os, open.lang === "id" ? text.langs.id : text.langs.en].filter(Boolean).join(" · ")}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setOpen(null)} aria-label={text.close}>
                <Icon name="close" />
              </button>
            </header>
            <div className="drawer-scroll">
              <section className="drawer-part">
                <header>
                  <h3>{t.trail}</h3>
                </header>
                <Trail code={open.code} seen={open.lastAt} views={open.views} lang={lang} />
              </section>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}

function Trail({ code, seen, views, lang }: { code: string; seen: string; views: number; lang: Lang }) {
  const t = adminText[lang].visits;
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const stop = new AbortController();
    fetch(`/api/admin/trail?v=${encodeURIComponent(code)}`, { signal: stop.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { steps: Step[] }) => {
        setSteps(data.steps);
        setFailed(false);
      })
      .catch(() => stop.signal.aborted || setFailed(true));
    return () => stop.abort();
  }, [code, seen]);
  if (failed && !steps) return <p className="drawer-error">{t.failed}</p>;
  if (!steps)
    return (
      <Bones label={t.loading}>
        <ol className="trail trail-bones">
          {Array.from({ length: Math.min(8, Math.max(2, views)) }, (_, index) => (
            <li key={index}>
              <Bone w={30} h={30} round />
              <span className="bone-stack">
                <Bone w={["64%", "48%", "72%", "55%"][index % 4]} h={13} />
                <Bone w="28%" h={10} />
              </span>
              <Bone w={38} h={11} className="bone-time" />
            </li>
          ))}
        </ol>
      </Bones>
    );
  return (
    <ol className="trail">
      {steps.map((step, index) => (
        <li key={index} data-kind={step.kind}>
          <Icon name={STEP_ICONS[step.kind] ?? "arrow"} />
          <span>
            {t.steps[step.kind] ?? step.kind} {step.label && step.kind !== "chat_message" ? <b>{step.label}</b> : null}
            {step.kind === "view" && step.seconds ? (
              <small>
                {formatDuration(step.seconds, lang)}
                {step.scroll ? ` · ${t.read(step.scroll)}` : ""}
              </small>
            ) : null}
          </span>
          <time dateTime={step.at}>{formatDateTime(step.at, lang, "time")}</time>
        </li>
      ))}
    </ol>
  );
}
