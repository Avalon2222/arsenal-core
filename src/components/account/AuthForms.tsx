"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePasswordAction, loginAction, logoutAction, registerAction, updateNameAction } from "@/lib/auth/actions";
import type { FormState } from "@/lib/auth/actions";
import { localize } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { Icon } from "../Icon";
import { accountText, errorText } from "./text";

const idle: FormState = {};

function Message({ state, okText }: { state: FormState; okText?: string }) {
  const lang = useLang();
  if (state.error) {
    return (
      <p className="status is-error" role="alert">
        {errorText(lang, state.error)}
      </p>
    );
  }
  if (state.ok && okText) return <p className="status">{okText}</p>;
  return <p className="status" aria-live="polite" />;
}

export function LoginForm({ next }: { next: string }) {
  const lang = useLang();
  const t = accountText[lang].login;
  const [state, action, pending] = useActionState(loginAction, idle);
  return (
    <form className="fields auth-fields" action={action}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="login-email">{t.email}</label>
        <input id="login-email" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
      </div>
      <div className="field">
        <label htmlFor="login-password">{t.password}</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Message state={state} />
      <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? t.busy : t.submit}
        <Icon name="arrow" className="ic-move" />
      </button>
      <p className="auth-alt">
        {t.noAccount} <Link href={localize(lang, `/register${next ? `?next=${encodeURIComponent(next)}` : ""}`)}>{t.register}</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const lang = useLang();
  const t = accountText[lang].register;
  const [state, action, pending] = useActionState(registerAction, idle);
  return (
    <form className="fields auth-fields" action={action}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <div className="field hp" aria-hidden="true">
        <label htmlFor="register-website">Website</label>
        <input id="register-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="register-name">{t.name}</label>
        <input id="register-name" name="name" autoComplete="name" required minLength={2} autoFocus />
      </div>
      <div className="field">
        <label htmlFor="register-email">{t.email}</label>
        <input id="register-email" name="email" type="email" autoComplete="email" inputMode="email" required />
      </div>
      <div className="half">
        <div className="field">
          <label htmlFor="register-password">
            {t.password} <i>{t.passwordHint}</i>
          </label>
          <input id="register-password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <div className="field">
          <label htmlFor="register-confirm">{t.confirm}</label>
          <input id="register-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </div>
      </div>
      <Message state={state} />
      <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? t.busy : t.submit}
        <Icon name="arrow" className="ic-move" />
      </button>
      <p className="brief-privacy">
        {t.terms} <Link href={localize(lang, "/privacy")}>{t.privacy}</Link>
      </p>
      <p className="auth-alt">
        {t.hasAccount} <Link href={localize(lang, `/login${next ? `?next=${encodeURIComponent(next)}` : ""}`)}>{t.login}</Link>
      </p>
    </form>
  );
}

export function NameForm({ name }: { name: string }) {
  const lang = useLang();
  const t = accountText[lang].account;
  const [state, action, pending] = useActionState(updateNameAction, idle);
  return (
    <form className="fields" action={action}>
      <div className="field">
        <label htmlFor="account-name">{t.name}</label>
        <input id="account-name" name="name" defaultValue={name} autoComplete="name" required minLength={2} />
      </div>
      <Message state={state} okText={t.saved} />
      <div>
        <button className="btn btn-sm" type="submit" disabled={pending}>
          {t.save}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const lang = useLang();
  const t = accountText[lang].account;
  const [state, action, pending] = useActionState(changePasswordAction, idle);
  return (
    <form className="fields" action={action} key={state.ok}>
      <div className="field">
        <label htmlFor="pw-current">{t.current}</label>
        <input id="pw-current" name="current" type="password" autoComplete="current-password" required />
      </div>
      <div className="half">
        <div className="field">
          <label htmlFor="pw-new">{t.newPassword}</label>
          <input id="pw-new" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <div className="field">
          <label htmlFor="pw-confirm">{t.confirm}</label>
          <input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </div>
      </div>
      <Message state={state} okText={t.changed} />
      <div>
        <button className="btn btn-sm" type="submit" disabled={pending}>
          {t.change}
        </button>
      </div>
    </form>
  );
}

export function LogoutButton({ className = "btn btn-sm" }: { className?: string }) {
  const lang = useLang();
  return (
    <form action={logoutAction}>
      <input type="hidden" name="lang" value={lang} />
      <button className={className} type="submit">
        <Icon name="close" />
        {accountText[lang].account.signOut}
      </button>
    </form>
  );
}
