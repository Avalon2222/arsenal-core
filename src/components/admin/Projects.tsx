"use client";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { formatMoneyShort } from "@/content/pricing";
import { STAGES, daysUntil, paidSum, unpaidSum, worthOf, worthSum } from "@/lib/analytics/board";
import type { Stage, Sum } from "@/lib/analytics/board";
import type { LogEntry } from "@/lib/analytics/clients";
import type { Brief } from "@/lib/analytics/queries";
import type { Lang } from "@/lib/i18n";
import { ClientDrawer, dayText } from "./ClientDrawer";
import type { Owner } from "./ClientDrawer";
import { adminText } from "./text";
import { useClients, useOpenClient } from "./useClients";

/** Every deal as a project: how far it is, when it is due, and what is still to be paid. */
export function Projects({ stored, log, owners, me, lang }: { stored: Brief[]; log: LogEntry[]; owners: Owner[]; me: string; lang: Lang }) {
  const t = adminText[lang].projects;
  const { clients, change, remove, failed } = useClients(stored);
  const [openId, open] = useOpenClient();
  const won = clients.filter((brief) => brief.status === "won");
  // The nearest deadline first; those without one after that, the oldest first.
  const running = won.filter((brief) => brief.stage !== "live").sort((a, b) => (a.dueAt || "9").localeCompare(b.dueAt || "9") || (a.wonAt ?? a.at).localeCompare(b.wonAt ?? b.at));
  const finished = won.filter((brief) => brief.stage === "live").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const sumText = (sum: Sum) => (sum.length ? sum.map(({ total, currency }) => formatMoneyShort(total, currency, lang)).join(" + ") : "–");
  const card = (brief: Brief) => <Project key={brief.id} brief={brief} owner={owners.find((item) => item.id === brief.ownerId)} lang={lang} onOpen={() => open(brief.id)} onStage={(stage) => void change(brief.id, { stage })} />;
  return (
    <>
      {won.length ? (
        <>
          <div className="tiles tiles-4">
            {[
              [t.tiles.running, String(running.length)],
              [t.tiles.worth, sumText(worthSum(won))],
              [t.tiles.paid, sumText(paidSum(won))],
              [t.tiles.unpaid, sumText(unpaidSum(won))],
            ].map(([label, value], index) => (
              <div className="tile" key={label}>
                <p className="tile-label">{label}</p>
                <p className={`tile-value${index ? " tile-money" : ""}`}>{value}</p>
              </div>
            ))}
          </div>
          {failed && !openId ? (
            <p className="drawer-error" role="alert">
              {adminText[lang].briefs.failed}
            </p>
          ) : null}
          <div className="section-bar">
            <h2>{t.running}</h2>
          </div>
          {running.length ? <ul className="projects">{running.map(card)}</ul> : <p className="card-empty">{t.noneRunning}</p>}
          {finished.length ? (
            <>
              <div className="section-bar">
                <h2>{t.finished}</h2>
              </div>
              <ul className="projects">{finished.map(card)}</ul>
            </>
          ) : null}
        </>
      ) : (
        <p className="card-empty">{t.none}</p>
      )}
      <ClientDrawer brief={clients.find((brief) => brief.id === openId) ?? null} log={log} owners={owners} me={me} lang={lang} failed={failed} onChange={change} onRemove={remove} onClose={() => open(null)} />
    </>
  );
}

function Project({ brief, owner, lang, onOpen, onStage }: { brief: Brief; owner?: Owner; lang: Lang; onOpen: () => void; onStage: (stage: Stage) => void }) {
  const text = adminText[lang];
  const t = text.projects;
  const at = STAGES.indexOf(brief.stage);
  const worth = worthOf(brief);
  const share = worth ? Math.min(100, Math.round((brief.paid / worth) * 100)) : 0;
  const days = brief.dueAt && brief.stage !== "live" ? daysUntil(brief.dueAt) : null;
  const money = (value: number) => formatMoneyShort(value, brief.currency, lang);
  return (
    <li className="project">
      <button type="button" className="project-open" onClick={onOpen}>
        <span>
          <b>{brief.business || brief.name}</b>
          {brief.business ? <small>{brief.name}</small> : null}
        </span>
        {owner ? <Avatar name={owner.name} src={owner.avatar} size={28} /> : null}
      </button>
      <ol className="stages">
        {STAGES.map((stage, index) => (
          <li key={stage} data-state={index < at || brief.stage === "live" ? "done" : index === at ? "now" : undefined}>
            <button type="button" onClick={() => onStage(stage)} aria-pressed={index === at}>
              <i aria-hidden="true">{index < at || brief.stage === "live" ? <Icon name="check" /> : null}</i>
              <span>{t.stages[stage]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="project-foot">
        {brief.stage === "live" ? null : (
          <p className={`project-due${days !== null && days < 0 ? " is-late" : days !== null && days <= 3 ? " is-today" : ""}`}>
            <Icon name="calendar" />
            {brief.dueAt ? (
              <>
                {dayText(brief.dueAt, lang)} <small>{days !== null && days <= 14 ? text.tasks.kinds.due(days) : ""}</small>
              </>
            ) : (
              t.noDue
            )}
          </p>
        )}
        <p className="project-paid">{brief.value === 0 ? t.free : !worth ? t.noValue : share >= 100 ? `${t.paidAll} · ${money(worth)}` : t.paidOf(money(brief.paid), money(worth))}</p>
        {worth && brief.value !== 0 ? (
          <span className="bar-track" aria-hidden="true">
            <span className="bar-fill" style={{ width: `${share}%` }} />
          </span>
        ) : null}
      </div>
    </li>
  );
}
