"use client";

import { useRef, useState } from "react";
import { optionLabel } from "@/content/intake";
import type { Field } from "@/content/intake";
import type { Answer } from "@/lib/intake";
import { isHexColor } from "@/lib/intake";
import type { Lang } from "@/lib/i18n";
import { Icon } from "../Icon";
import type { WizardText } from "./text";

const OTHERS = 3;
const COLORS = 3;
const SWATCHES = ["#f2c66d", "#1f3a5f", "#c0392b", "#2e7d5b", "#111111", "#f5f1e8"];

/** A text area that grows with what is typed, so nobody scrolls inside a small box. */
export function AutoArea({ value, onChange, minRows = 3, ...rest }: { value: string; onChange: (value: string) => void; minRows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fit = () => {
    const area = ref.current;
    if (!area) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight + 2}px`;
  };
  return (
    <textarea
      {...rest}
      ref={(node) => {
        ref.current = node;
        fit();
      }}
      rows={minRows}
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
        fit();
      }}
    />
  );
}

/** One question of the brief, drawn by its kind. `value` is undefined until it is answered. */
export function FieldView({
  id,
  field,
  value,
  onChange,
  lang,
  usd,
  t,
}: {
  id: string;
  field: Field;
  value: Answer | undefined;
  onChange: (value: Answer | undefined) => void;
  lang: Lang;
  usd: boolean;
  t: WizardText;
}) {
  const hintId = field.hint ? `${id}-hint` : undefined;
  const hint = field.hint ? (
    <p className="bw-hint" id={hintId}>
      {field.hint[lang]}
    </p>
  ) : null;

  if (field.kind === "text" || field.kind === "long" || field.kind === "date") {
    const text = typeof value === "string" ? value : "";
    return (
      <div className="bw-field">
        <label className="bw-label" htmlFor={id}>
          {field.label[lang]}
        </label>
        {field.kind === "long" ? (
          <AutoArea id={id} value={text} onChange={(next) => onChange(next || undefined)} placeholder={field.placeholder?.[lang]} maxLength={field.max ?? 1000} aria-describedby={hintId} />
        ) : field.kind === "date" ? (
          <input id={id} type="date" value={text} min={new Date().toISOString().slice(0, 10)} onChange={(event) => onChange(event.target.value || undefined)} aria-describedby={hintId} />
        ) : (
          <input
            id={id}
            type="text"
            value={text}
            onChange={(event) => onChange(event.target.value || undefined)}
            placeholder={field.placeholder?.[lang]}
            maxLength={field.max ?? 200}
            inputMode={field.inputMode}
            autoComplete={field.autoComplete ?? "off"}
            autoCapitalize={field.inputMode === "url" || field.inputMode === "email" ? "none" : undefined}
            spellCheck={field.inputMode === "url" || field.inputMode === "email" || field.inputMode === "tel" ? false : undefined}
            aria-describedby={hintId}
          />
        )}
        {hint}
      </div>
    );
  }

  if (field.kind === "one") {
    return (
      <fieldset className="bw-field">
        <legend className="bw-label">{field.label[lang]}</legend>
        <div className="bw-chips" role="radiogroup" aria-describedby={hintId}>
          {field.options.map((option) => (
            <label key={option.id} className="bw-chip">
              <input
                type="radio"
                name={id}
                value={option.id}
                checked={value === option.id}
                onChange={() => onChange(option.id)}
                // A second click on the chosen answer takes it back: every question here may stay open.
                onClick={() => {
                  if (value === option.id) onChange(undefined);
                }}
              />
              <span>{optionLabel(option, lang, usd)}</span>
            </label>
          ))}
        </div>
        {hint}
      </fieldset>
    );
  }

  if (field.kind === "many") return <ManyField id={id} field={field} value={Array.isArray(value) ? value : []} onChange={onChange} lang={lang} usd={usd} t={t} hint={hint} hintId={hintId} />;

  return <ColorField id={id} field={field} value={Array.isArray(value) ? value : []} onChange={onChange} lang={lang} t={t} hint={hint} />;
}

function ManyField({
  id,
  field,
  value,
  onChange,
  lang,
  usd,
  t,
  hint,
  hintId,
}: {
  id: string;
  field: Extract<Field, { kind: "many" }>;
  value: string[];
  onChange: (value: Answer | undefined) => void;
  lang: Lang;
  usd: boolean;
  t: WizardText;
  hint: React.ReactNode;
  hintId?: string;
}) {
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const known = field.options.map((option) => option.id);
  const own = value.filter((item) => !known.includes(item));
  const set = (next: string[]) => onChange(next.length ? next : undefined);
  const toggle = (item: string) => set(value.includes(item) ? value.filter((other) => other !== item) : [...value, item]);
  const addOwn = () => {
    const text = draft.trim().slice(0, 60);
    setDraft("");
    setTyping(false);
    if (!text || value.includes(text) || own.length >= OTHERS) return;
    set([...value, text]);
  };
  return (
    <fieldset className="bw-field">
      <legend className="bw-label">{field.label[lang]}</legend>
      <div className="bw-chips" aria-describedby={hintId}>
        {field.options.map((option) => (
          <label key={option.id} className="bw-chip">
            <input type="checkbox" name={id} value={option.id} checked={value.includes(option.id)} onChange={() => toggle(option.id)} />
            <span>
              <Icon name="check" className="bw-chip-tick" />
              {optionLabel(option, lang, usd)}
            </span>
          </label>
        ))}
        {own.map((item) => (
          <label key={item} className="bw-chip">
            <input type="checkbox" name={id} value={item} checked onChange={() => toggle(item)} />
            <span>
              <Icon name="check" className="bw-chip-tick" />
              {item}
            </span>
          </label>
        ))}
        {field.other && own.length < OTHERS ? (
          typing ? (
            <span className="bw-chip bw-chip-input">
              <input
                type="text"
                autoFocus
                value={draft}
                maxLength={60}
                placeholder={t.otherPh}
                aria-label={field.other[lang]}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={addOwn}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addOwn();
                  }
                  if (event.key === "Escape") {
                    setDraft("");
                    setTyping(false);
                  }
                }}
              />
            </span>
          ) : (
            <button type="button" className="bw-chip bw-chip-add" onClick={() => setTyping(true)}>
              <span>
                <Icon name="plus" />
                {field.other[lang]}
              </span>
            </button>
          )
        ) : null}
      </div>
      {hint}
    </fieldset>
  );
}

function ColorField({ id, field, value, onChange, lang, t, hint }: { id: string; field: Field; value: string[]; onChange: (value: Answer | undefined) => void; lang: Lang; t: WizardText; hint: React.ReactNode }) {
  const colors = value.filter(isHexColor);
  const set = (next: string[]) => onChange(next.length ? next : undefined);
  const next = SWATCHES.find((swatch) => !colors.includes(swatch)) ?? "#888888";
  return (
    <fieldset className="bw-field">
      <legend className="bw-label">{field.label[lang]}</legend>
      <div className="bw-colors">
        {colors.map((color, index) => (
          <span key={index} className="bw-color">
            <input type="color" value={color} aria-label={`${field.label[lang]} ${index + 1}`} onChange={(event) => set(colors.map((old, at) => (at === index ? event.target.value.toLowerCase() : old)))} />
            <code>{color}</code>
            <button type="button" aria-label={`${t.removeColor} ${color}`} onClick={() => set(colors.filter((_, at) => at !== index))}>
              <Icon name="close" />
            </button>
          </span>
        ))}
        {colors.length < COLORS ? (
          <button type="button" className="bw-chip bw-chip-add" id={id} onClick={() => set([...colors, next])}>
            <span>
              <Icon name="plus" />
              {t.addColor}
            </span>
          </button>
        ) : null}
      </div>
      {hint}
    </fieldset>
  );
}
