"use client";

import { useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { formatMoneyShort } from "@/content/pricing";
import { BRIEF_STATUSES, daysUntil, pipelineOf, worthOf, worthSum } from "@/lib/analytics/board";
import type { BriefStatus, Sum } from "@/lib/analytics/board";
import type { LogEntry } from "@/lib/analytics/clients";
import type { Brief } from "@/lib/analytics/queries";
import type { Lang } from "@/lib/i18n";
import { ClientDrawer, dayText } from "./ClientDrawer";
import type { Owner } from "./ClientDrawer";
import { ClientForm } from "./ClientForm";
import type { Prefill } from "./ClientForm";
import { Modal } from "./Modal";
import { adminText } from "./text";
import { useClients, useOpenClient } from "./useClients";
import { When } from "./When";

const sumText = (sum: Sum, lang: Lang) => (sum.length ? sum.map(({ total, currency }) => formatMoneyShort(total, currency, lang)).join(" + ") : "–");

/** Every client on one board, or in one list. Dragging a card, or the steps in its panel, moves it on. */
export function Clients({ stored, log, owners, me, lang, list: startsAsList, adding, prefill }: { stored: Brief[]; log: LogEntry[]; owners: Owner[]; me: string; lang: Lang; list: boolean; adding: boolean; prefill: Prefill }) {
  const text = adminText[lang];
  const t = text.briefs;
  const { clients, change, remove, failed } = useClients(stored);
  const [openId, open] = useOpenClient();
  const [asList, setAsList] = useState(startsAsList);
  const [query, setQuery] = useState("");
  const [owner, setOwner] = useState<number | "">("");
  const [add, setAdd] = useState(adding);
  const [tab, setTab] = useState<BriefStatus>(() => BRIEF_STATUSES.find((status) => stored.some((brief) => brief.status === status)) ?? "new");
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<BriefStatus | null>(null);
  const [said, setSaid] = useState("");

  const words = query.trim().toLowerCase();
  const shown = useMemo(
    () => clients.filter((brief) => (owner === "" || brief.ownerId === owner) && (!words || [brief.name, brief.business, brief.reach, brief.notes, brief.details, brief.code].some((value) => value.toLowerCase().includes(words)))),
    [clients, owner, words],
  );
  const pipeline = useMemo(() => pipelineOf(clients), [clients]);
  const ownerOf = (brief: Brief) => owners.find((item) => item.id === brief.ownerId);

  const view = (list: boolean) => {
    setAsList(list);
    const params = new URLSearchParams(window.location.search);
    if (list) params.set("view", "list");
    else params.delete("view");
    window.history.replaceState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`);
  };
  const closeForm = () => {
    setAdd(false);
    // The prefilled address is used up: a reload should not ask to add the same person again.
    if (adding) window.history.replaceState(null, "", window.location.pathname);
  };
  const drop = (status: BriefStatus) => {
    const brief = clients.find((item) => item.id === dragged);
    setDragged(null);
    setOver(null);
    if (!brief || brief.status === status) return;
    setSaid(t.moved(brief.name, t.status[status]));
    void change(brief.id, { status });
  };

  return (
    <>
      <div className="tiles tiles-4">
        <div className="tile">
          <p className="tile-label">{t.stats.open}</p>
          <p className="tile-value">{pipeline.open}</p>
        </div>
        <div className="tile">
          <p className="tile-label">{t.stats.worth}</p>
          <p className="tile-value tile-money">{sumText(pipeline.openWorth, lang)}</p>
        </div>
        <div className="tile">
          <p className="tile-label">{t.stats.winRate}</p>
          <p className="tile-value">{pipeline.winRate === null ? "–" : `${pipeline.winRate}%`}</p>
          <p className="tile-delta">{pipeline.winRate === null ? t.statsHint.none : t.statsHint.winRate}</p>
        </div>
        <div className="tile">
          <p className="tile-label">{t.stats.answer}</p>
          <p className="tile-value tile-money">{pipeline.answerHours === null ? "–" : t.hours(pipeline.answerHours)}</p>
          <p className="tile-delta">{pipeline.answerHours === null ? t.statsHint.none : t.statsHint.answer}</p>
        </div>
      </div>

      <div className="toolbar">
        <label className="find">
          <Icon name="search" />
          <input type="search" value={query} placeholder={t.find} aria-label={t.find} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <select aria-label={t.owner} value={owner} onChange={(event) => setOwner(event.target.value ? Number(event.target.value) : "")}>
          <option value="">{t.everyone}</option>
          {owners.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <div className="ranges" role="group" aria-label={t.title}>
          <button type="button" aria-pressed={!asList} onClick={() => view(false)}>
            {t.board}
          </button>
          <button type="button" aria-pressed={asList} onClick={() => view(true)}>
            {t.list}
          </button>
        </div>
        <span className="toolbar-end">
          <a className="btn btn-sm" href={`/api/admin/export?what=clients&lang=${lang}`} download title={text.exportCsv}>
            <Icon name="download" />
            CSV
          </a>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setAdd(true)}>
            <Icon name="plus" />
            {t.add}
          </button>
        </span>
      </div>

      {failed && !openId ? (
        <p className="drawer-error" role="alert">
          {t.failed}
        </p>
      ) : null}
      <p className="sr-only" role="status">
        {said}
      </p>

      {(words || owner !== "") && !shown.length ? (
        <p className="card-empty">{t.none2}</p>
      ) : asList ? (
        <div className="client-list">
          <table>
            <thead>
              <tr>
                <th scope="col">{text.users.name}</th>
                <th scope="col">Status</th>
                <th scope="col">{t.value}</th>
                <th scope="col">{t.owner}</th>
                <th scope="col">{t.follow}</th>
                <th scope="col">{t.sent}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((brief) => (
                <tr key={brief.id} onClick={() => open(brief.id)}>
                  <td>
                    <button type="button" onClick={(event) => (event.stopPropagation(), open(brief.id))}>
                      <b>{brief.name}</b>
                      {brief.business ? <small>{brief.business}</small> : null}
                    </button>
                  </td>
                  <td>
                    <span className={`pill pill-${brief.status}`}>{t.status[brief.status]}</span>
                  </td>
                  <td className="num">{worthOf(brief) ? formatMoneyShort(worthOf(brief), brief.currency, lang) : "–"}</td>
                  <td>{ownerOf(brief)?.name.split(" ")[0] ?? "–"}</td>
                  <td>{brief.followAt ? <DayChip day={brief.followAt} lang={lang} /> : "–"}</td>
                  <td>
                    <When at={brief.at} lang={lang} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="board-tabs" role="tablist" aria-label="Status">
            {BRIEF_STATUSES.map((status) => (
              <button key={status} type="button" role="tab" aria-selected={tab === status} onClick={() => setTab(status)}>
                {t.status[status]} <b>{shown.filter((brief) => brief.status === status).length}</b>
              </button>
            ))}
          </div>
          <div className="board" data-dragging={dragged !== null || undefined}>
            {BRIEF_STATUSES.map((status) => {
              const column = shown.filter((brief) => brief.status === status);
              const worth = worthSum(column);
              return (
                <section
                  key={status}
                  className={`column column-${status}`}
                  data-tab={tab === status || undefined}
                  data-over={over === status || undefined}
                  onDragOver={(event) => {
                    if (dragged === null) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    if (over !== status) setOver(status);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    drop(status);
                  }}
                >
                  <header>
                    <h2>
                      {t.status[status]} <b>{column.length}</b>
                    </h2>
                    {worth.length && status !== "lost" ? <small>{sumText(worth, lang)}</small> : null}
                  </header>
                  <ul>
                    {column.map((brief) => {
                      const taker = ownerOf(brief);
                      return (
                        <li key={brief.id}>
                          <button
                            type="button"
                            className="client-card"
                            draggable
                            data-lifted={dragged === brief.id || undefined}
                            onClick={() => open(brief.id)}
                            onDragStart={(event) => {
                              event.dataTransfer.effectAllowed = "move";
                              event.dataTransfer.setData("text/plain", brief.name);
                              setDragged(brief.id);
                            }}
                            onDragEnd={() => {
                              setDragged(null);
                              setOver(null);
                            }}
                          >
                            <span className="client-top">
                              <b>{brief.name}</b>
                              {taker ? <Avatar name={taker.name} src={taker.avatar} size={22} /> : null}
                            </span>
                            {brief.business ? <span className="client-business">{brief.business}</span> : null}
                            {brief.details ? <span className="client-text">{brief.details}</span> : null}
                            <span className="client-foot">
                              {worthOf(brief) ? <b className={brief.value === null ? "is-guess" : undefined}>{formatMoneyShort(worthOf(brief), brief.currency, lang)}</b> : null}
                              {brief.files.length ? (
                                <i title={t.files}>
                                  <Icon name="file" />
                                  {brief.files.length}
                                </i>
                              ) : null}
                              {brief.followAt && status !== "lost" ? <DayChip day={brief.followAt} lang={lang} /> : <When at={brief.at} lang={lang} />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {column.length ? null : <p className="column-empty">{t.empty}</p>}
                </section>
              );
            })}
          </div>
        </>
      )}

      <ClientDrawer brief={clients.find((brief) => brief.id === openId) ?? null} log={log} owners={owners} me={me} lang={lang} failed={failed} onChange={change} onRemove={remove} onClose={() => open(null)} />
      <Modal open={add} onClose={closeForm} label={t.form.title}>
        <ClientForm
          lang={lang}
          owners={owners}
          prefill={prefill}
          onClose={closeForm}
          onDone={(id) => {
            closeForm();
            open(id);
          }}
        />
      </Modal>
    </>
  );
}

/** A date to get in touch: gold when it is today, red when it has passed. */
export function DayChip({ day, lang }: { day: string; lang: Lang }) {
  const days = daysUntil(day);
  const t = adminText[lang].briefs;
  return (
    <span className={`day-chip${days < 0 ? " is-late" : days === 0 ? " is-today" : ""}`}>
      <Icon name="calendar" />
      {days === 0 ? t.days.today : days === 1 ? t.days.tomorrow : dayText(day, lang)}
    </span>
  );
}
