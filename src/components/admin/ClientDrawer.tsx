"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { CURRENCIES, formatMoney } from "@/content/pricing";
import type { Currency } from "@/content/pricing";
import { BRIEF_STATUSES, STAGES, jakartaDay, worthOf } from "@/lib/analytics/board";
import type { LogEntry } from "@/lib/analytics/clients";
import type { Brief, BriefPatch } from "@/lib/analytics/queries";
import { replyDraft } from "@/lib/analytics/reply";
import { looksLikeEmail, readReach, whatsappNumber } from "@/lib/brief";
import { formatDateTime } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { BriefContent } from "./BriefContent";
import { Modal } from "./Modal";
import { adminText } from "./text";
import { When } from "./When";

export type Owner = { id: number; name: string; avatar: string | null };

/** "2027-01-09" → "9 Jan". */
export const dayText = (day: string, lang: Lang) => formatDateTime(`${day}T05:00:00Z`, lang, "date");
const inDays = (days: number) => jakartaDay(new Date(Date.now() + days * 24 * 3600_000));

/** Everything about one client, beside the board: who takes care of it, the money, the dates, the notes, the brief and its history. */
export function ClientDrawer({ brief, log, owners, me, lang, failed, onChange, onRemove, onClose }: { brief: Brief | null; log: LogEntry[]; owners: Owner[]; me: string; lang: Lang; failed: boolean; onChange: (id: number, patch: BriefPatch) => Promise<boolean>; onRemove: (id: number) => void; onClose: () => void }) {
  return (
    <Modal open={Boolean(brief)} onClose={onClose} label={brief?.name ?? adminText[lang].briefs.title}>
      {brief ? <Panel key={brief.id} brief={brief} log={log} owners={owners} me={me} lang={lang} failed={failed} change={(patch) => onChange(brief.id, patch)} onRemove={() => onRemove(brief.id)} onClose={onClose} /> : null}
    </Modal>
  );
}

function Panel({ brief, log, owners, me, lang, failed, change, onRemove, onClose }: { brief: Brief; log: LogEntry[]; owners: Owner[]; me: string; lang: Lang; failed: boolean; change: (patch: BriefPatch) => Promise<boolean>; onRemove: () => void; onClose: () => void }) {
  const text = adminText[lang];
  const t = text.briefs;
  const id = useId();
  const won = brief.status === "won";
  return (
    <div className="drawer">
      <header className="drawer-head">
        <div>
          <h2>{brief.name}</h2>
          <p>
            {[brief.business, brief.origin === "web" ? brief.code : t.manual].filter(Boolean).join(" · ")} · <When at={brief.at} lang={lang} />
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={text.close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="drawer-scroll">
        {failed ? (
          <p className="drawer-error" role="alert">
            {t.failed}
          </p>
        ) : null}
        <fieldset className="moves">
          <legend className="sr-only">Status</legend>
          {BRIEF_STATUSES.map((status) => (
            <label key={status} className={`move move-${status}`}>
              <input type="radio" name={`${id}-status`} checked={brief.status === status} onChange={() => void change({ status })} />
              <span>{t.status[status]}</span>
            </label>
          ))}
        </fieldset>

        <Contact brief={brief} lang={lang} me={me} />

        <section className="drawer-part">
          <header>
            <h3>{t.track}</h3>
          </header>
          {won ? (
            <fieldset className="stage-pick">
              <legend>{t.stage}</legend>
              <div>
                {STAGES.map((stage, index) => (
                  <label key={stage} data-done={STAGES.indexOf(brief.stage) >= index || undefined}>
                    <input type="radio" name={`${id}-stage`} checked={brief.stage === stage} onChange={() => void change({ stage })} />
                    <span>{text.projects.stages[stage]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="track">
            <div className="ctl">
              <label htmlFor={`${id}-owner`}>{t.owner}</label>
              <select id={`${id}-owner`} value={brief.ownerId ?? ""} onChange={(event) => void change({ ownerId: event.target.value ? Number(event.target.value) : null })}>
                <option value="">{t.nobody}</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ctl">
              <label htmlFor={`${id}-follow`}>{t.follow}</label>
              <DayField id={`${id}-follow`} value={brief.followAt} clear={t.clearDate} onSave={(followAt) => void change({ followAt })} />
              <div className="quick">
                {([0, 1, 7] as const).map((days) => (
                  <button key={days} type="button" aria-pressed={brief.followAt === inDays(days)} onClick={() => void change({ followAt: inDays(days) })}>
                    {days === 0 ? t.days.today : days === 1 ? t.days.tomorrow : t.days.week}
                  </button>
                ))}
              </div>
            </div>
            <div className="ctl">
              <label htmlFor={`${id}-value`}>{t.value}</label>
              <div className="money">
                <select aria-label={text.csv.currency} value={brief.currency} onChange={(event) => void change({ currency: event.target.value as Currency })}>
                  {[...CURRENCIES].reverse().map((currency) => (
                    <option key={currency} value={currency}>
                      {currency === "IDR" ? "Rp" : "$"}
                    </option>
                  ))}
                </select>
                <MoneyField id={`${id}-value`} value={brief.value} lang={lang} placeholder={brief.value === null && worthOf(brief) ? grouped(worthOf(brief), lang) : ""} onSave={(value) => void change({ value })} />
              </div>
              <small>{brief.value === null && worthOf(brief) ? `${formatMoney(worthOf(brief), brief.currency, lang)} ${t.fromEstimate}` : t.valueHint}</small>
            </div>
            {won ? (
              <>
                <div className="ctl">
                  <label htmlFor={`${id}-paid`}>{t.paid}</label>
                  <div className="money">
                    <span>{brief.currency === "IDR" ? "Rp" : "$"}</span>
                    <MoneyField id={`${id}-paid`} value={brief.paid || null} lang={lang} placeholder="0" onSave={(paid) => void change({ paid: paid ?? 0 })} />
                  </div>
                  {worthOf(brief) > brief.paid ? (
                    <div className="quick">
                      {[0.5, 1].map((share) => (
                        <button key={share} type="button" onClick={() => void change({ paid: Math.round(worthOf(brief) * share) })}>
                          {share === 1 ? text.projects.paidAll : "50%"}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="ctl">
                  <label htmlFor={`${id}-due`}>{t.due}</label>
                  <DayField id={`${id}-due`} value={brief.dueAt} clear={t.clearDate} onSave={(dueAt) => void change({ dueAt })} />
                </div>
              </>
            ) : null}
          </div>
          <Notes stored={brief.notes} lang={lang} onSave={(notes) => change({ notes })} />
        </section>

        <BriefContent brief={brief} lang={lang} />

        <History entries={log.filter((entry) => entry.briefId === brief.id)} brief={brief} owners={owners} lang={lang} />

        <button
          type="button"
          className="btn btn-sm btn-danger drawer-delete"
          onClick={() => {
            if (!window.confirm(t.confirm)) return;
            onRemove();
            onClose();
          }}
        >
          {t.delete}
        </button>
      </div>
    </div>
  );
}

/** The ways to reach the client, and a first version of the message. */
function Contact({ brief, lang, me }: { brief: Brief; lang: Lang; me: string }) {
  const t = adminText[lang].briefs;
  // Older briefs may hold anything in the contact field; newer ones are an email, a number, or both.
  const reach = readReach(brief.reach);
  const email = reach ? reach.email : looksLikeEmail(brief.reach) ? brief.reach : "";
  const digits = reach ? whatsappNumber(reach.phone) : email ? "" : brief.reach.replace(/\D/g, "").replace(/^0/, "62");
  const whatsapp = digits.length >= 9 ? `https://wa.me/${digits}` : "";
  const instagram = /^@([\w.]{1,30})$/.exec(brief.reach.trim())?.[1];
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const copy = (what: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(what);
    window.setTimeout(() => setCopied(""), 1800);
  };
  const subject = encodeURIComponent(`Re: ${brief.business || brief.name}`);
  const body = draft ? encodeURIComponent(draft) : "";
  return (
    <section className="drawer-part contact-part">
      {brief.reach ? (
        <p className="reach">
          <span>{brief.reach}</span>
          <button type="button" className="icon-btn" onClick={() => copy("reach", brief.reach)} aria-label={t.copy} title={t.copy}>
            <Icon name={copied === "reach" ? "check" : "copy"} />
          </button>
        </p>
      ) : null}
      {draft !== null ? (
        <div className="draft">
          <label htmlFor="client-draft">{t.draft}</label>
          <textarea id="client-draft" value={draft} rows={9} onChange={(event) => setDraft(event.target.value)} />
          <small>{t.draftHint}</small>
        </div>
      ) : null}
      <div className="contact-row">
        {whatsapp ? (
          <a className="btn btn-sm btn-primary" href={body ? `${whatsapp}?text=${body}` : whatsapp} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" />
            {t.whatsapp}
          </a>
        ) : null}
        {email ? (
          <a className={`btn btn-sm${whatsapp ? "" : " btn-primary"}`} href={`mailto:${email}?subject=${subject}${body ? `&body=${body}` : ""}`}>
            <Icon name="mail" />
            {t.reply}
          </a>
        ) : null}
        {instagram ? (
          <a className="btn btn-sm btn-primary" href={`https://ig.me/m/${instagram}`} target="_blank" rel="noopener noreferrer">
            <Icon name="instagram" />
            Instagram
          </a>
        ) : null}
        {draft === null ? (
          <button type="button" className="btn btn-sm" onClick={() => setDraft(replyDraft(brief, me))}>
            <Icon name="spark" />
            {t.draft}
          </button>
        ) : (
          <button type="button" className="btn btn-sm" onClick={() => copy("draft", draft)}>
            <Icon name={copied === "draft" ? "check" : "copy"} />
            {copied === "draft" ? t.copied : t.copyDraft}
          </button>
        )}
      </div>
    </section>
  );
}

function DayField({ id, value, clear, onSave }: { id: string; value: string; clear: string; onSave: (day: string) => void }) {
  // Typing a date by keyboard passes through half-finished values; only a whole one, or leaving the field, is saved.
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const save = (day: string) => day !== value && onSave(day);
  return (
    <div className="day">
      <input
        id={id}
        type="date"
        value={text}
        min="2024-01-01"
        max="2099-12-31"
        onChange={(event) => {
          const day = event.target.value;
          setText(day);
          if (/^20\d\d-/.test(day)) save(day);
        }}
      />
      {value ? (
        <button type="button" className="icon-btn" onClick={() => save("")} aria-label={clear} title={clear}>
          <Icon name="close" />
        </button>
      ) : null}
    </div>
  );
}

const grouped = (value: number, lang: Lang) => new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-GB").format(value);

/** A whole amount, grouped while it is typed. Saved on Enter or on leaving the field. */
export function MoneyField({ id, name, value, lang, placeholder, onSave }: { id: string; name?: string; value: number | null; lang: Lang; placeholder?: string; onSave?: (value: number | null) => void }) {
  const [digits, setDigits] = useState(value === null ? "" : String(value));
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setDigits(value === null ? "" : String(value));
  }, [value]);
  const save = () => {
    editing.current = false;
    const next = digits ? Number(digits) : null;
    if (next !== value) onSave?.(next);
  };
  return (
    <input
      id={id}
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={digits ? grouped(Number(digits), lang) : ""}
      onChange={(event) => {
        editing.current = true;
        setDigits(event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 11));
      }}
      onBlur={save}
      onKeyDown={(event) => event.key === "Enter" && onSave && (event.preventDefault(), event.currentTarget.blur())}
    />
  );
}

/** The notes. What is being typed is never overwritten by the dashboard's own refresh, and is saved on leaving the field or closing the panel. */
function Notes({ stored, lang, onSave }: { stored: string; lang: Lang; onSave: (notes: string) => Promise<boolean> }) {
  const t = adminText[lang].briefs;
  const id = useId();
  const [text, setText] = useState(stored);
  const [state, setState] = useState<"idle" | "editing" | "saved">("idle");
  const latest = useRef({ text, stored, dirty: false, onSave });
  useEffect(() => {
    latest.current = { text, stored, dirty: state === "editing", onSave };
  });
  useEffect(() => {
    if (state !== "editing") setText(stored);
  }, [stored, state]);
  useEffect(
    () => () => {
      const last = latest.current;
      if (last.dirty && last.text !== last.stored) void last.onSave(last.text);
    },
    [],
  );
  const save = async () => {
    if (state !== "editing") return;
    if (text === stored) return setState("idle");
    const ok = await onSave(text);
    // Typing on while the answer was under way keeps the field in the hands of whoever types.
    if (ok && latest.current.text === text) setState("saved");
  };
  return (
    <div className="ctl notes">
      <label htmlFor={id}>
        {t.notes} <i>{t.notesHint}</i>
      </label>
      <textarea
        id={id}
        value={text}
        maxLength={4000}
        rows={4}
        onChange={(event) => {
          setState("editing");
          setText(event.target.value);
        }}
        onBlur={() => void save()}
      />
      <p className="notes-foot">
        <span role="status">{state === "saved" ? t.saved : ""}</span>
        {state === "editing" ? (
          <button type="button" className="btn btn-sm" onClick={() => void save()}>
            {t.save}
          </button>
        ) : null}
      </p>
    </div>
  );
}

function History({ entries, brief, owners, lang }: { entries: LogEntry[]; brief: Brief; owners: Owner[]; lang: Lang }) {
  const text = adminText[lang];
  const t = text.briefs;
  const say = (entry: LogEntry) => {
    const { kind, detail } = entry;
    const value =
      kind === "status"
        ? (t.status[detail as keyof typeof t.status] ?? detail)
        : kind === "stage"
          ? (text.projects.stages[detail as keyof typeof text.projects.stages] ?? detail)
          : kind === "owner"
            ? detail && (owners.find((owner) => owner.id === Number(detail))?.name ?? t.someone)
            : (kind === "value" || kind === "paid") && detail
              ? formatMoney(Number(detail), brief.currency, lang)
              : (kind === "follow" || kind === "due") && detail
                ? dayText(detail, lang)
                : detail;
    return t.log[kind]?.(value) ?? kind;
  };
  return (
    <section className="drawer-part">
      <header>
        <h3>{t.history}</h3>
      </header>
      {entries.length ? (
        <ol className="history">
          {entries.map((entry) => {
            const owner = owners.find((item) => item.name === entry.who);
            return (
              <li key={entry.id}>
                <Avatar name={entry.who || "?"} src={owner?.avatar} size={24} />
                <span>
                  <b>{entry.who.split(" ")[0] || t.someone}</b> {say(entry)}
                </span>
                <When at={entry.at} lang={lang} />
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="card-empty">{t.noHistory}</p>
      )}
    </section>
  );
}
