"use client";

import { useActionState, useEffect, useState } from "react";
import { briefDeleteAction, briefNotesAction, briefStatusAction } from "@/lib/auth/admin-actions";
import type { FormState } from "@/lib/auth/actions";
import { BRIEF_STATUSES } from "@/lib/analytics/queries";
import type { Brief } from "@/lib/analytics/queries";
import { formatMoney, lineName, quoteTotalLines, selectionTitle } from "@/content/pricing";
import { looksLikeEmail, readReach, whatsappNumber } from "@/lib/brief";
import { formatDateTime, timeAgo } from "@/lib/format";
import { formatBytes, intakeLines, intakeSections, isHexColor } from "@/lib/intake";
import { SLOT_TEXT, isFileSlot } from "@/content/intake";
import type { Lang } from "@/lib/i18n";
import { Icon } from "../Icon";
import { adminText } from "./text";

/** One brief: a short line that opens into the full text, the contact buttons, status and notes. */
export function BriefRow({ brief, lang, open = false }: { brief: Brief; lang: Lang; open?: boolean }) {
  const t = adminText[lang].briefs;
  const [notes, saveNotes, savingNotes] = useActionState(briefNotesAction, {} as FormState);
  // The dashboard refreshes itself; a panel someone opened stays open, and a note being typed is never
  // overwritten by the stored one. Once saved, or while untouched, the stored text leads again.
  const [isOpen, setIsOpen] = useState(open);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(brief.notes);
  useEffect(() => {
    if (notes.ok) setEditing(false);
  }, [notes]);
  useEffect(() => {
    if (!editing) setText(brief.notes);
  }, [brief.notes, editing]);
  const estimate = brief.estimate;
  // Older briefs may hold anything in the contact field; newer ones are an email, a number, or both.
  const reach = readReach(brief.reach);
  const email = reach ? reach.email : looksLikeEmail(brief.reach) ? brief.reach : "";
  const digits = reach ? whatsappNumber(reach.phone) : email ? "" : brief.reach.replace(/\D/g, "").replace(/^0/, "62");
  const whatsapp = digits.length >= 9 ? `https://wa.me/${digits}` : "";
  const delivery = brief.delivered === true ? "ok" : brief.delivered === false ? "failed" : "pending";
  // Briefs sent before the long form have no answers and no files: nothing extra is drawn for them.
  const usd = estimate?.currency === "USD";
  const sections = intakeSections(brief.intake, lang, usd);
  const [copied, setCopied] = useState(false);
  const fullText = () =>
    [
      `${brief.code} · ${brief.name}${brief.business ? ` (${brief.business})` : ""}`,
      brief.reach,
      "",
      brief.details,
      ...intakeLines(brief.intake, lang, usd),
      ...(brief.files.length ? ["", `[ ${t.files} ]`, ...brief.files.map((file) => `${file.name} (${formatBytes(file.size)})`)] : []),
    ].join("\n");
  return (
    <details className="brief-row" id={`brief-${brief.id}`} open={isOpen} onToggle={(event) => setIsOpen(event.currentTarget.open)}>
      <summary>
        <span className="brief-who">
          <b>{brief.name}</b>
          {brief.business ? <span>{brief.business}</span> : null}
          <span className={`pill pill-${brief.status}`}>{t.status[brief.status]}</span>
          {brief.estimate?.once ? <span className="brief-estimate">{formatMoney(brief.estimate.once, brief.estimate.currency, lang)}</span> : null}
          {brief.files.length ? (
            <span className="brief-clip" title={t.files}>
              <Icon name="file" />
              {brief.files.length}
            </span>
          ) : null}
        </span>
        <span className="brief-when">
          {brief.source ? <span>{brief.source}</span> : null}
          <time dateTime={brief.at} title={formatDateTime(brief.at, lang, "long")}>
            {timeAgo(brief.at, lang)}
          </time>
        </span>
        <span className="brief-teaser">{brief.details}</span>
      </summary>
      <div className="brief-body">
        <div>
          <p className="brief-text">{brief.details}</p>
          {sections.length ? (
            <div className="brief-intake">
              {sections.map((section) => (
                <section key={section.id}>
                  <h4>{section.title}</h4>
                  <dl>
                    {section.rows.map((row) => (
                      <div key={row.id}>
                        <dt>{row.label}</dt>
                        <dd>
                          {row.kind === "colors" && Array.isArray(row.raw)
                            ? row.raw.filter(isHexColor).map((color) => (
                                <span className="brief-color" key={color}>
                                  <i style={{ background: color }} />
                                  {color}
                                </span>
                              ))
                            : row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          ) : null}
          {brief.files.length ? (
            <div className="brief-files">
              <h4>
                {t.files} <span>{brief.files.length}</span>
              </h4>
              <ul>
                {brief.files.map((file) => {
                  const image = /^image\/(png|jpeg|webp)$/.test(file.type);
                  const href = `/api/brief/file/${file.id}`;
                  return (
                    <li key={file.id}>
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`${href}?view=1`} alt="" loading="lazy" />
                      ) : (
                        <span className="brief-file-ext">{file.name.split(".").pop()?.slice(0, 4)}</span>
                      )}
                      <span className="brief-file-name">
                        <b>{file.name}</b>
                        <small>
                          {isFileSlot(file.slot) ? SLOT_TEXT[file.slot].label[lang] : file.slot} · {formatBytes(file.size)}
                        </small>
                      </span>
                      {image ? (
                        <a className="btn btn-sm" href={`${href}?view=1`} target="_blank" rel="noopener noreferrer">
                          {t.view}
                        </a>
                      ) : null}
                      <a className="btn btn-sm" href={href} download={file.name}>
                        {t.download}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p>{t.filesHint}</p>
            </div>
          ) : null}
          <dl className="brief-facts">
            <dt>{t.code}</dt>
            <dd>{brief.code}</dd>
            <dt>{lang === "id" ? "Kontak" : "Contact"}</dt>
            <dd>{brief.reach}</dd>
            <dt>{t.services}</dt>
            <dd>{brief.services.join(", ") || "-"}</dd>
            <dt>{t.pack}</dt>
            <dd>{brief.selection ? selectionTitle(brief.selection, lang) : brief.pack || "-"}</dd>
            {estimate ? (
              <>
                <dt>{t.estimate}</dt>
                <dd>
                  <ul className="brief-quote">
                    {estimate.lines.map((line) => (
                      <li key={line.id}>
                        <span>{lineName(line, lang)}</span>
                        <b>
                          {formatMoney(line.launch, estimate.currency, lang)}
                          {line.period === "month" ? <small>/{lang === "id" ? "bln" : "mo"}</small> : line.period === "year" ? <small>/{lang === "id" ? "thn" : "yr"}</small> : null}
                        </b>
                      </li>
                    ))}
                    {quoteTotalLines(estimate, lang).map((total, index) => (
                      <li key={total.label} className={index === 0 ? "brief-quote-total" : "brief-quote-total brief-quote-more"}>
                        <span>{total.label}</span>
                        <b>{total.value}</b>
                      </li>
                    ))}
                  </ul>
                  <small className="brief-quote-hint">
                    {estimate.saved ? `${t.saving} ${formatMoney(estimate.saved, estimate.currency, lang)} · ` : ""}
                    {t.estimateHint}
                  </small>
                </dd>
              </>
            ) : null}
            <dt>{t.timeline}</dt>
            <dd>{brief.timeline || "-"}</dd>
            <dt>{t.language}</dt>
            <dd>{brief.lang === "id" ? "Bahasa Indonesia" : "English"}</dd>
            {brief.source || brief.country ? (
              <>
                <dt>{t.from}</dt>
                <dd>{[brief.source, brief.country].filter(Boolean).join(" · ")}</dd>
              </>
            ) : null}
            <dt>{t.sent}</dt>
            <dd>{formatDateTime(brief.at, lang, "long")}</dd>
            <dt>Email</dt>
            <dd>
              <span className={`delivered${delivery === "failed" ? " is-failed" : delivery === "pending" ? " is-pending" : ""}`}>{delivery === "ok" ? t.delivered : delivery === "failed" ? t.notDelivered : t.pending}</span>
            </dd>
          </dl>
          <div className="brief-actions-row">
            {email ? (
              <a className="btn btn-sm btn-primary" href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${brief.business || brief.name}`)}`}>
                <Icon name="mail" />
                {t.reply}
              </a>
            ) : null}
            {whatsapp ? (
              <a className="btn btn-sm btn-primary" href={whatsapp} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" />
                {t.whatsapp}
              </a>
            ) : null}
            <button className="btn btn-sm" type="button" onClick={() => navigator.clipboard?.writeText(brief.reach)}>
              <Icon name="copy" />
              {t.copy}
            </button>
            <button
              className="btn btn-sm"
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(fullText());
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              <Icon name="copy" />
              {copied ? t.copied : t.copyAll}
            </button>
          </div>
        </div>
        <div className="brief-side">
          <form action={briefStatusAction} className="field">
            <input type="hidden" name="id" value={brief.id} />
            <label htmlFor={`status-${brief.id}`}>Status</label>
            <select key={brief.status} id={`status-${brief.id}`} name="status" defaultValue={brief.status} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
              {BRIEF_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.status[status]}
                </option>
              ))}
            </select>
          </form>
          <form action={saveNotes} className="field">
            <input type="hidden" name="id" value={brief.id} />
            <label htmlFor={`notes-${brief.id}`}>
              {t.notes} <i>{t.notesHint}</i>
            </label>
            <textarea
              id={`notes-${brief.id}`}
              name="notes"
              value={text}
              onChange={(event) => {
                setEditing(true);
                setText(event.target.value);
              }}
            />
            <p className="status" aria-live="polite">
              {notes.ok ? t.saved : ""}
            </p>
            <button className="btn btn-sm" type="submit" disabled={savingNotes}>
              {t.save}
            </button>
          </form>
          <form
            action={briefDeleteAction}
            onSubmit={(event) => {
              if (!window.confirm(t.confirm)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={brief.id} />
            <button className="btn btn-sm btn-danger" type="submit">
              {t.delete}
            </button>
          </form>
        </div>
      </div>
    </details>
  );
}
