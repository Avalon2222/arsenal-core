"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { SLOT_TEXT, isFileSlot } from "@/content/intake";
import { formatMoney, lineName, quoteTotalLines, selectionTitle } from "@/content/pricing";
import type { Brief } from "@/lib/analytics/queries";
import { countryName, formatDateTime } from "@/lib/format";
import { formatBytes, intakeLines, intakeSections, isHexColor } from "@/lib/intake";
import type { Lang } from "@/lib/i18n";
import { adminText } from "./text";

/** Everything the client wrote: the message, the answers of the long form, the files and the chosen package. */
export function BriefContent({ brief, lang }: { brief: Brief; lang: Lang }) {
  const t = adminText[lang].briefs;
  const estimate = brief.estimate;
  const delivery = brief.delivered === true ? "ok" : brief.delivered === false ? "failed" : "pending";
  // Briefs sent before the long form have no answers and no files: nothing extra is drawn for them.
  const usd = estimate?.currency === "USD";
  const sections = intakeSections(brief.intake, lang, usd);
  const web = brief.origin === "web";
  const [copied, setCopied] = useState(false);
  const copyAll = () => {
    const text = [
      `${brief.code} · ${brief.name}${brief.business ? ` (${brief.business})` : ""}`,
      brief.reach,
      "",
      brief.details,
      ...intakeLines(brief.intake, lang, usd),
      ...(brief.files.length ? ["", `[ ${t.files} ]`, ...brief.files.map((file) => `${file.name} (${formatBytes(file.size)})`)] : []),
    ].join("\n");
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <section className="drawer-part">
      <header>
        <h3>{t.theirBrief}</h3>
        <button className="text-btn" type="button" onClick={copyAll}>
          {copied ? t.copied : t.copyAll}
        </button>
      </header>
      {brief.details ? <p className="brief-text">{brief.details}</p> : <p className="card-empty">{t.empty}</p>}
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
                    <a className="icon-btn" href={`${href}?view=1`} target="_blank" rel="noopener noreferrer" aria-label={`${t.view} ${file.name}`} title={t.view}>
                      <Icon name="expand" />
                    </a>
                  ) : null}
                  <a className="icon-btn" href={href} download={file.name} aria-label={`${t.download} ${file.name}`} title={t.download}>
                    <Icon name="download" />
                  </a>
                </li>
              );
            })}
          </ul>
          <p>{t.filesHint}</p>
        </div>
      ) : null}
      <dl className="brief-facts">
        {brief.selection || brief.pack ? (
          <>
            <dt>{t.pack}</dt>
            <dd>{brief.selection ? selectionTitle(brief.selection, lang) : brief.pack}</dd>
          </>
        ) : null}
        {brief.services.length ? (
          <>
            <dt>{t.services}</dt>
            <dd>{brief.services.join(", ")}</dd>
          </>
        ) : null}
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
        {brief.timeline ? (
          <>
            <dt>{t.timeline}</dt>
            <dd>{brief.timeline}</dd>
          </>
        ) : null}
        {brief.source || brief.country ? (
          <>
            <dt>{t.from}</dt>
            <dd>{[brief.source, brief.country && countryName(brief.country, lang)].filter(Boolean).join(" · ")}</dd>
          </>
        ) : null}
        <dt>{t.sent}</dt>
        <dd>{formatDateTime(brief.at, lang, "long")}</dd>
        {web ? (
          <>
            <dt>{t.language}</dt>
            <dd>{adminText[lang].langs[brief.lang === "id" ? "id" : "en"]}</dd>
            <dt>{t.code}</dt>
            <dd>{brief.code}</dd>
            <dt>Email</dt>
            <dd>
              <span className={`delivered${delivery === "failed" ? " is-failed" : delivery === "pending" ? " is-pending" : ""}`}>{delivery === "ok" ? t.delivered : delivery === "failed" ? t.notDelivered : t.pending}</span>
            </dd>
          </>
        ) : null}
      </dl>
    </section>
  );
}
