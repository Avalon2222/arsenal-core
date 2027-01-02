"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { errorText } from "@/components/account/text";
import { twoStepConfirmAction, twoStepOffAction, twoStepStartAction } from "@/lib/auth/admin-actions";
import type { TwoStepState } from "@/lib/auth/admin-actions";
import type { FormState } from "@/lib/auth/actions";
import type { Lang } from "@/lib/i18n";
import { CodeField } from "../account/CodeField";
import { adminText } from "./text";

function Problem({ code, lang }: { code?: string; lang: Lang }) {
  return (
    <p className={`status${code ? " is-error" : ""}`} role={code ? "alert" : undefined}>
      {errorText(lang, code)}
    </p>
  );
}

/** Turns the code after the password on or off for the signed-in admin. */
export function TwoStep({ on, lang }: { on: boolean; lang: Lang }) {
  return on ? <TurnOff lang={lang} /> : <SetUp lang={lang} />;
}

function SetUp({ lang }: { lang: Lang }) {
  const t = adminText[lang].settings.twoStep;
  const [start, startAction, starting] = useActionState(twoStepStartAction, {} as TwoStepState);
  const [state, action, pending] = useActionState(twoStepConfirmAction, {} as FormState);
  const router = useRouter();
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);

  if (!start.setup) {
    return (
      <form className="fields" action={startAction}>
        <p className="two-step-lead">{t.offLead}</p>
        <div className="field">
          <label htmlFor="two-current">{t.password}</label>
          <input id="two-current" name="current" type="password" autoComplete="current-password" required />
        </div>
        <Problem code={start.error} lang={lang} />
        <div>
          <button className="btn btn-sm btn-primary" type="submit" disabled={starting} aria-busy={starting}>
            {t.start}
          </button>
        </div>
      </form>
    );
  }

  const { secret, uri, size, path } = start.setup;
  return (
    <form className="fields" action={action}>
      <ol className="two-step-list">
        <li>{t.stepApp}</li>
        <li>
          {t.stepScan}
          <svg className="two-step-qr" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label={t.qr}>
            <path d={`M0 0h${size}v${size}H0z`} fill="#fff" />
            <path d={path} fill="#000" />
          </svg>
          <a className="btn btn-sm two-step-open" href={uri}>
            {t.open}
          </a>
          <small>
            {t.manual} <code>{secret.match(/.{1,4}/g)!.join(" ")}</code>
          </small>
        </li>
        <li>{t.stepCode}</li>
      </ol>
      <CodeField id="two-code" label={t.code} />
      <Problem code={state.error} lang={lang} />
      <div>
        <button className="btn btn-sm btn-primary" type="submit" disabled={pending} aria-busy={pending}>
          {t.confirm}
        </button>
      </div>
    </form>
  );
}

function TurnOff({ lang }: { lang: Lang }) {
  const t = adminText[lang].settings.twoStep;
  const [state, action, pending] = useActionState(twoStepOffAction, {} as FormState);
  return (
    <>
      <p className="two-step-lead">
        <span className="pill pill-new">{t.on}</span> {t.onLead}
      </p>
      <details className="two-step-off">
        <summary>{t.turnOff}</summary>
        <form className="fields" action={action}>
          <CodeField id="two-off" label={t.code} />
          <Problem code={state.error} lang={lang} />
          <div>
            <button className="btn btn-sm btn-danger" type="submit" disabled={pending} aria-busy={pending}>
              {t.turnOff}
            </button>
          </div>
        </form>
      </details>
    </>
  );
}
