"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { Icon } from "@/components/Icon";
import { CURRENCIES } from "@/content/pricing";
import { BRIEF_STATUSES } from "@/lib/analytics/board";
import type { FormState } from "@/lib/auth/actions";
import { clientCreateAction } from "@/lib/auth/admin-actions";
import type { Lang } from "@/lib/i18n";
import type { Owner } from "./ClientDrawer";
import { MoneyField } from "./ClientDrawer";
import { adminText } from "./text";

export type Prefill = { name?: string; reach?: string; source?: string };

/** Writes down someone who did not come through the brief form. */
export function ClientForm({ lang, owners, prefill, onDone, onClose }: { lang: Lang; owners: Owner[]; prefill: Prefill; onDone: (id: number) => void; onClose: () => void }) {
  const text = adminText[lang];
  const t = text.briefs;
  const f = t.form;
  const id = useId();
  const [state, save, saving] = useActionState(clientCreateAction, {} as FormState);
  // Controlled, because React empties a form after its action, also when the answer was "a name is needed".
  const [fields, setFields] = useState({ name: prefill.name ?? "", business: "", reach: prefill.reach ?? "", source: prefill.source ?? "", details: "" });
  const bind = (key: keyof typeof fields) => ({ id: `${id}-${key}`, name: key, value: fields[key], onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFields({ ...fields, [key]: event.target.value }) });
  useEffect(() => {
    if (state.ok) onDone(Number(state.ok));
    // Once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <form action={save} className="drawer client-form">
      <header className="drawer-head">
        <div>
          <h2>{f.title}</h2>
          <p>{f.lead}</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={text.close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="drawer-scroll">
        <div className="track">
          <div className="ctl">
            <label htmlFor={`${id}-name`}>{f.name}</label>
            <input {...bind("name")} autoFocus={!prefill.name} required maxLength={120} autoComplete="off" />
            {state.error ? <small role="alert">{f.need}</small> : null}
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-business`}>{f.business}</label>
            <input {...bind("business")} maxLength={160} autoComplete="off" />
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-reach`}>{f.reach}</label>
            <input {...bind("reach")} maxLength={160} autoComplete="off" />
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-source`}>{f.source}</label>
            <input {...bind("source")} maxLength={60} list={`${id}-sources`} autoComplete="off" />
            <datalist id={`${id}-sources`}>
              {f.sources.map((source) => (
                <option key={source} value={source} />
              ))}
            </datalist>
          </div>
          <div className="ctl ctl-wide">
            <label htmlFor={`${id}-details`}>{f.details}</label>
            <textarea {...bind("details")} rows={4} maxLength={4000} />
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-status`}>{f.status}</label>
            <select id={`${id}-status`} name="status" defaultValue="contacted">
              {BRIEF_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.status[status]}
                </option>
              ))}
            </select>
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-owner`}>{t.owner}</label>
            <select id={`${id}-owner`} name="owner" defaultValue="">
              <option value="">{t.nobody}</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </div>
          <div className="ctl">
            <label htmlFor={`${id}-value`}>{t.value}</label>
            <div className="money">
              <select name="currency" aria-label={text.csv.currency} defaultValue="IDR">
                {[...CURRENCIES].reverse().map((currency) => (
                  <option key={currency} value={currency}>
                    {currency === "IDR" ? "Rp" : "$"}
                  </option>
                ))}
              </select>
              <MoneyField id={`${id}-value`} name="value" value={null} lang={lang} />
            </div>
            <small>{t.valueHint}</small>
          </div>
        </div>
      </div>
      <footer className="drawer-foot">
        <button className="btn btn-primary" type="submit" disabled={saving || !fields.name.trim()} aria-busy={saving}>
          {f.save}
        </button>
      </footer>
    </form>
  );
}
