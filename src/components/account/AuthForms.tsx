"use client";

import { Link } from "../Link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { acceptLegalAction, changePasswordAction, deleteAccountAction, loginAction, loginCodeAction, logoutAction, registerAction, updateProfileAction } from "@/lib/auth/actions";
import type { FormState } from "@/lib/auth/actions";
import { PROFILE_EVENT } from "@/lib/auth/events";
import type { Profile } from "@/lib/auth/profile";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { whatsappLink } from "@/content/site";
import { useLang } from "../LangProvider";
import { Icon } from "../Icon";
import { LegalText } from "../legal/LegalText";
import "../legal/legal.css";
import { AvatarPicker } from "./AvatarPicker";
import { CodeField } from "./CodeField";
import { accountText, errorText, validityMessage } from "./text";

const idle: FormState = {};

/**
 * A browser words its own "please fill in this field" in the language of the device.
 * This puts those messages in the language of the page, and clears them as the visitor types.
 */
function useLocalValidity(lang: Lang) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    const refuse = (event: Event) => {
      const field = event.target as HTMLInputElement;
      field.setCustomValidity("");
      if (!field.validity.valid) field.setCustomValidity(validityMessage(lang, field));
    };
    const clear = (event: Event) => (event.target as HTMLInputElement).setCustomValidity?.("");
    // "invalid" does not bubble, so it is caught on its way down.
    form.addEventListener("invalid", refuse, true);
    form.addEventListener("input", clear);
    form.addEventListener("change", clear);
    return () => {
      form.removeEventListener("invalid", refuse, true);
      form.removeEventListener("input", clear);
      form.removeEventListener("change", clear);
    };
  }, [lang]);
  return ref;
}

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

/** The two boxes someone ticks before an account exists: terms and age, then personal data. Never ticked in advance. */
function ConsentBoxes() {
  const t = accountText[useLang()].consent;
  return (
    <div className="consent">
      <label className="consent-row">
        <input type="checkbox" name="accept_terms" value="1" required />
        <span>
          <LegalText text={t.terms} newTab />
        </span>
      </label>
      <label className="consent-row">
        <input type="checkbox" name="accept_privacy" value="1" required />
        <span>
          <LegalText text={t.privacy} newTab />
        </span>
      </label>
    </div>
  );
}

/** Email and password, then the code for accounts that ask for one. Starting over begins with an empty form. */
export function LoginForm({ next }: { next: string }) {
  const [round, setRound] = useState(0);
  return <LoginSteps key={round} next={next} restart={() => setRound(round + 1)} />;
}

function LoginSteps({ next, restart }: { next: string; restart: () => void }) {
  const [state, action, pending] = useActionState(loginAction, idle);
  if (state.ticket) return <CodeForm next={next} ticket={state.ticket} restart={restart} />;
  return <PasswordStep next={next} state={state} action={action} pending={pending} />;
}

function CodeForm({ next, ticket, restart }: { next: string; ticket: string; restart: () => void }) {
  const lang = useLang();
  const t = accountText[lang].login;
  const [state, action, pending] = useActionState(loginCodeAction, idle);
  const form = useLocalValidity(lang);
  return (
    <form ref={form} className="fields auth-fields" action={action}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="ticket" value={ticket} />
      <p>{t.codeLead}</p>
      <CodeField id="login-code" label={t.code} focus />
      <Message state={state} />
      <button className="btn btn-primary btn-block" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? t.busy : t.submit}
        <Icon name="arrow" className="ic-move" />
      </button>
      <p className="auth-alt">
        <button className="auth-restart" type="button" onClick={restart}>
          {t.restart}
        </button>
      </p>
    </form>
  );
}

function PasswordStep({ next, state, action, pending }: { next: string; state: FormState; action: (form: FormData) => void; pending: boolean }) {
  const lang = useLang();
  const t = accountText[lang].login;
  const form = useLocalValidity(lang);
  const reset = whatsappLink(lang, t.forgotMessage);
  return (
    <form ref={form} className="fields auth-fields" action={action}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="login-email">{t.email}</label>
        <input id="login-email" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
      </div>
      <div className="field">
        <label htmlFor="login-password">{t.password}</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required />
        {reset ? (
          <p className="field-hint auth-forgot">
            {t.forgot}{" "}
            <a href={reset} target="_blank" rel="noopener noreferrer">
              {t.forgotLink}
            </a>
          </p>
        ) : null}
      </div>
      <Message state={state} />
      <button className="btn btn-primary btn-block" type="submit" disabled={pending} aria-busy={pending}>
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
  const form = useLocalValidity(lang);
  return (
    <form ref={form} className="fields auth-fields" action={action}>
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
      <div className="half">
        <div className="field">
          <label htmlFor="register-company">
            {t.company} <i>{t.optional}</i>
          </label>
          <input id="register-company" name="company" autoComplete="organization" maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="register-phone">
            {t.phone} <i>{t.optional}</i>
          </label>
          <input id="register-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={32} placeholder="08…" />
        </div>
      </div>
      <div className="field">
        <span className="field-label">
          {t.photo} <i>{t.optional}</i>
        </span>
        <AvatarPicker name="" current={null} />
      </div>
      <ConsentBoxes />
      <Message state={state} />
      <button className="btn btn-primary btn-block" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? t.busy : t.submit}
        <Icon name="arrow" className="ic-move" />
      </button>
      <p className="auth-alt">
        {t.hasAccount} <Link href={localize(lang, `/login${next ? `?next=${encodeURIComponent(next)}` : ""}`)}>{t.login}</Link>
      </p>
    </form>
  );
}

export function ProfileForm({ user, avatar, avatarIsDefault }: { user: { name: string } & Profile; avatar: string | null; avatarIsDefault: boolean }) {
  const lang = useLang();
  const t = accountText[lang].account;
  const [state, action, pending] = useActionState(updateProfileAction, idle);
  const router = useRouter();
  useEffect(() => {
    if (!state.ok) return;
    window.dispatchEvent(new Event(PROFILE_EVENT));
    router.refresh();
  }, [state, router]);
  return (
    <form className="fields profile-fields" action={action}>
      <div className="field">
        <span className="field-label">{t.photo}</span>
        <AvatarPicker key={avatar ?? "none"} name={user.name} current={avatar} isDefault={avatarIsDefault} />
      </div>
      <div className="field">
        <label htmlFor="account-name">{t.name}</label>
        <input id="account-name" name="name" defaultValue={user.name} autoComplete="name" required minLength={2} maxLength={80} />
      </div>
      <div className="half">
        <div className="field">
          <label htmlFor="account-company">{t.company}</label>
          <input id="account-company" name="company" defaultValue={user.company} autoComplete="organization" maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="account-phone">{t.phone}</label>
          <input id="account-phone" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" inputMode="tel" maxLength={32} placeholder="08…" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="account-city">{t.city}</label>
        <input id="account-city" name="city" defaultValue={user.city} autoComplete="address-level2" maxLength={60} />
      </div>
      <div className="field">
        <label htmlFor="account-bio">
          {t.bio} <i>{t.bioHint}</i>
        </label>
        <textarea id="account-bio" name="bio" defaultValue={user.bio} maxLength={400} rows={3} />
      </div>
      <Message state={state} okText={t.saved} />
      <div>
        <button className="btn btn-sm" type="submit" disabled={pending} aria-busy={pending}>
          {t.save}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm({ minLength = 8 }: { minLength?: number }) {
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
          <input id="pw-new" name="password" type="password" autoComplete="new-password" required minLength={minLength} />
        </div>
        <div className="field">
          <label htmlFor="pw-confirm">{t.confirm}</label>
          <input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={minLength} />
        </div>
      </div>
      <Message state={state} okText={t.changed} />
      <div>
        <button className="btn btn-sm" type="submit" disabled={pending} aria-busy={pending}>
          {t.change}
        </button>
      </div>
    </form>
  );
}

/** For members whose account is older than the current legal texts. */
export function ConsentForm() {
  const lang = useLang();
  const t = accountText[lang].consent;
  const [state, action, pending] = useActionState(acceptLegalAction, idle);
  return (
    <form className="fields" action={action}>
      <ConsentBoxes />
      <Message state={state} />
      <div>
        <button className="btn btn-sm btn-primary" type="submit" disabled={pending} aria-busy={pending}>
          {t.submit}
        </button>
      </div>
    </form>
  );
}

/** Folded away, asks for the password and a tick: enough to never happen by accident. */
export function DeleteAccountForm() {
  const lang = useLang();
  const t = accountText[lang].account;
  const [state, action, pending] = useActionState(deleteAccountAction, idle);
  return (
    <details className="danger">
      <summary>{t.danger}</summary>
      <p className="account-meta">{t.dangerLead}</p>
      <form className="fields" action={action}>
        <input type="hidden" name="lang" value={lang} />
        <div className="field">
          <label htmlFor="delete-current">{t.dangerPassword}</label>
          <input id="delete-current" name="current" type="password" autoComplete="current-password" required />
        </div>
        <label className="consent-row">
          <input type="checkbox" required />
          <span>{t.dangerConfirm}</span>
        </label>
        <Message state={state} />
        <div>
          <button className="btn btn-sm btn-danger" type="submit" disabled={pending} aria-busy={pending}>
            {t.dangerButton}
          </button>
        </div>
      </form>
    </details>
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
