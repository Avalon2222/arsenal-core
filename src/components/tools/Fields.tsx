"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { formatAmount, MONEY, moneyMark, parseAmount, typeAmount } from "@/lib/tools/amount";
import type { Money } from "@/lib/tools/amount";
import { Icon } from "../Icon";
import type { IconName } from "../Icon";
import { useLang } from "../LangProvider";

const text = {
  en: { copied: "Copied", failed: "Press and hold to copy", money: "Currency" },
  id: { copied: "Tersalin", failed: "Tekan lama untuk menyalin", money: "Mata uang" },
};

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="field tl-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="tl-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  error,
  rows,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  error?: string;
  /** More than one line. */
  rows?: number;
  placeholder?: string;
  type?: "text" | "tel" | "url" | "date";
  inputMode?: "tel" | "url" | "text";
  maxLength?: number;
  autoComplete?: string;
}) {
  const id = useId();
  const { type = "text", autoComplete = "off", ...common } = rest;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      {rows ? (
        <textarea id={id} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} {...common} />
      ) : (
        <input id={id} type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} {...common} />
      )}
    </Field>
  );
}

/** A number field that groups thousands while typing. The number goes out, the text stays here. */
export function AmountInput({ value, onChange, decimals = 3, prefix, suffix, label, id, max }: { value: number; onChange: (value: number) => void; decimals?: number; prefix?: string; suffix?: string; label?: string; id?: string; max?: number }) {
  const lang = useLang();
  const show = (number: number) => (number ? formatAmount(number, lang, decimals) : "");
  const [draft, setDraft] = useState(() => show(value));
  const [known, setKnown] = useState({ value, decimals });
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  // The number was changed from outside, or the currency has other decimals.
  if (known.value !== value || known.decimals !== decimals) {
    setKnown({ value, decimals });
    setDraft(show(value));
  }

  // Grouping changes the length of the text, so the caret is put back after the same digit.
  useLayoutEffect(() => {
    if (caret.current === null || !input.current) return;
    let left = caret.current;
    let at = draft.length;
    while (at > 0 && left > 0) {
      at -= 1;
      if (/\d/.test(draft[at]!)) left -= 1;
    }
    input.current.setSelectionRange(at, at);
    caret.current = null;
  }, [draft]);

  return (
    <span className="tl-amount">
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      <input
        ref={input}
        id={id}
        type="text"
        inputMode={decimals ? "decimal" : "numeric"}
        autoComplete="off"
        aria-label={label}
        placeholder="0"
        value={draft}
        onChange={(event) => {
          const typed = event.target.value;
          const end = event.target.selectionStart ?? typed.length;
          const next = typeAmount(draft, typed, lang, decimals);
          const number = Math.min(parseAmount(next, lang, decimals), max ?? Infinity);
          caret.current = typed.slice(end).replace(/\D/g, "").length;
          setDraft(max !== undefined && parseAmount(next, lang, decimals) > max ? show(max) : next);
          setKnown({ value: number, decimals });
          onChange(number);
        }}
        onBlur={() => setDraft(show(value))}
      />
      {suffix ? <span aria-hidden="true">{suffix}</span> : null}
    </span>
  );
}

export function AmountField({ label, hint, ...rest }: { label: string; hint?: ReactNode } & Omit<Parameters<typeof AmountInput>[0], "label" | "id">) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <AmountInput id={id} {...rest} />
    </Field>
  );
}

/** A percentage with a slider for the thumb and a field for the exact number. */
export function PercentField({ label, hint, value, onChange, max = 90 }: { label: string; hint?: ReactNode; value: number; onChange: (value: number) => void; max?: number }) {
  const id = useId();
  return (
    <div className="field tl-field tl-percent">
      <div className="tl-percent-top">
        <label htmlFor={id}>{label}</label>
        <AmountInput id={id} value={value} onChange={onChange} decimals={1} suffix="%" max={max} />
      </div>
      <input type="range" min={0} max={max} step={1} value={Math.round(value)} aria-label={label} style={{ "--at": `${(Math.min(value, max) / max) * 100}%` } as React.CSSProperties} onChange={(event) => onChange(Number(event.target.value))} />
      {hint ? <p className="tl-hint">{hint}</p> : null}
    </div>
  );
}

export function Choices<T extends string>({ label, value, options, onChange, compact }: { label: string; value: T; options: { id: T; label: string; icon?: IconName }[]; onChange: (value: T) => void; compact?: boolean }) {
  const name = useId();
  return (
    <fieldset className={`field tl-field${compact ? " tl-compact" : ""}`}>
      <legend>{label}</legend>
      <div className="choices">
        {options.map((option) => (
          <label key={option.id} className="choice">
            <input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} />
            <span>
              {option.icon ? <Icon name={option.icon} /> : null}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ label, checked, onChange, children }: { label: string; checked: boolean; onChange: (checked: boolean) => void; children?: ReactNode }) {
  return (
    <div className="tl-toggle">
      <label>
        <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <span className="tl-knob" aria-hidden="true" />
        {label}
      </label>
      {checked ? children : null}
    </div>
  );
}

export function MoneyPicker({ value, onChange }: { value: Money; onChange: (value: Money) => void }) {
  const lang = useLang();
  const id = useId();
  return (
    <div className="tl-money">
      <label htmlFor={id}>{text[lang].money}</label>
      <span className="tl-select">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value as Money)}>
          {MONEY.map((money) => (
            <option key={money} value={money}>
              {money} ({moneyMark(money)})
            </option>
          ))}
        </select>
        <Icon name="chevron" />
      </span>
    </div>
  );
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Browsers inside other apps often refuse the clipboard but still allow this older way.
    const area = document.createElement("textarea");
    area.value = value;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    return done;
  }
}

export function CopyButton({ value, label, primary, icon = "copy", disabled }: { value: string; label: string; primary?: boolean; icon?: IconName; disabled?: boolean }) {
  const lang = useLang();
  const [state, setState] = useState<"" | "copied" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timer = window.setTimeout(() => setState(""), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <button type="button" className={`btn${primary ? " btn-primary" : ""}`} disabled={disabled} onClick={async () => setState((await copyText(value)) ? "copied" : "failed")}>
      <Icon name={state === "copied" ? "check" : icon} />
      <span aria-live="polite">{state ? text[lang][state] : label}</span>
    </button>
  );
}

/** On a phone the result sits below a long form, so the main number also travels along the top. */
export function LiveBar({ label, value }: { label: string; value: string }) {
  return (
    <p className="tl-live" aria-hidden="true">
      <span>{label}</span>
      <b>{value}</b>
    </p>
  );
}

/** One line of a result: what it is on the left, the number on the right. */
export function Result({ label, value, big, note }: { label: string; value: string; big?: boolean; note?: string }) {
  return (
    <div className={big ? "tl-result is-big" : "tl-result"}>
      <dt>
        {label}
        {note ? <small>{note}</small> : null}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}
