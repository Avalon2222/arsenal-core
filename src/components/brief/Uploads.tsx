"use client";

import { useState } from "react";
import { FILE_LIMITS, FILE_SLOTS, SLOT_TEXT } from "@/content/intake";
import type { FileSlot } from "@/content/intake";
import { formatBytes } from "@/lib/intake";
import type { Lang } from "@/lib/i18n";
import { Icon } from "../Icon";
import type { WizardText } from "./text";

export type Attached = { key: string; slot: FileSlot; name: string; blob: Blob; size: number; preview: string | null; state: "ready" | "sending" | "sent" | "failed" };

/** Three places to drop material: the logo, real photos, and documents. Nothing leaves the browser until the brief is sent. */
export function Uploads({ files, onAdd, onRemove, lang, t, notices, busy }: { files: Attached[]; onAdd: (slot: FileSlot, list: File[]) => void; onRemove: (key: string) => void; lang: Lang; t: WizardText; notices: string[]; busy: boolean }) {
  const [over, setOver] = useState<FileSlot | null>(null);
  return (
    <div className="bw-uploads">
      {FILE_SLOTS.map((slot) => {
        const text = SLOT_TEXT[slot];
        const mine = files.filter((file) => file.slot === slot);
        const room = Math.min(FILE_LIMITS.perSlot[slot] - mine.length, FILE_LIMITS.count - files.length);
        return (
          <div key={slot} className="bw-field bw-slot">
            <span className="bw-label" id={`bw-slot-${slot}`}>
              {text.label[lang]}
              <i>
                {mine.length}/{FILE_LIMITS.perSlot[slot]}
              </i>
            </span>
            {mine.length ? (
              <ul className="bw-files">
                {mine.map((file) => (
                  <li key={file.key} className={`bw-file is-${file.state}`}>
                    {file.preview ? <img src={file.preview} alt="" /> : <span className="bw-file-icon">{(file.name.split(".").pop() || "file").slice(0, 4)}</span>}
                    <span className="bw-file-text">
                      <b>{file.name}</b>
                      <small>{formatBytes(file.size)}</small>
                    </span>
                    <button type="button" aria-label={`${t.remove} ${file.name}`} onClick={() => onRemove(file.key)} disabled={busy}>
                      <Icon name="close" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {room > 0 ? (
              <label
                className={`bw-drop${over === slot ? " is-over" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(slot);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={(event) => {
                  event.preventDefault();
                  setOver(null);
                  onAdd(slot, [...event.dataTransfer.files]);
                }}
              >
                <input
                  type="file"
                  accept={text.accept}
                  multiple={FILE_LIMITS.perSlot[slot] > 1}
                  aria-labelledby={`bw-slot-${slot}`}
                  onChange={(event) => {
                    onAdd(slot, [...(event.target.files ?? [])]);
                    event.target.value = "";
                  }}
                />
                <Icon name="upload" />
                <span>
                  {t.drop} <u>{t.browse}</u>
                </span>
              </label>
            ) : null}
            <p className="bw-hint">{text.hint[lang]}</p>
          </div>
        );
      })}
      <div className="bw-notices" role="status" aria-live="polite">
        {notices.map((notice) => (
          <p key={notice}>{notice}</p>
        ))}
      </div>
    </div>
  );
}
