"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PROFILE_EVENT } from "@/lib/auth/events";
import { localize } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

const text = {
  en: { login: "Sign in", register: "Create account", account: "My account", dashboard: "Dashboard" },
  id: { login: "Masuk", register: "Daftar", account: "Akun saya", dashboard: "Dashboard" },
};

type Role = "" | "member" | "admin";
type Me = { name: string; role: Role; avatar: string | null };

/** The role from the plain display cookie set at sign-in. The real check happens on the server. */
function readRole(): Role {
  const match = document.cookie.match(/(?:^|;\s*)adfa_role=(admin|member)/);
  return (match?.[1] as Role) || "";
}

let mePromise: Promise<Me | null> | null = null;
let meFor = "";

/** Name and photo of the signed-in person, fetched once per sign-in and again after the profile form saves. */
function fetchMe(): Promise<Me | null> {
  const cookie = document.cookie.match(/(?:^|;\s*)adfa_role=([^;]*)/)?.[0] || "";
  if (meFor !== cookie) mePromise = null;
  meFor = cookie;
  mePromise ??= fetch("/api/me", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : { user: null }))
    .then((body: { user?: Me | null }) => body.user ?? null)
    .catch(() => null);
  return mePromise;
}

/**
 * Who is signed in: the role at once from the cookie, the name and photo a moment
 * later. Read again on every navigation, because signing in or out moves the page
 * without reloading the header.
 */
function useAccount(): { role: Role; me: Me | null } {
  const pathname = usePathname();
  const [role, setRole] = useState<Role>("");
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    const current = readRole();
    setRole(current);
    if (!current) {
      mePromise = null;
      setMe(null);
      return;
    }
    let alive = true;
    const load = () => void fetchMe().then((user) => alive && setMe(user));
    const refresh = () => {
      mePromise = null;
      load();
    };
    load();
    window.addEventListener(PROFILE_EVENT, refresh);
    return () => {
      alive = false;
      window.removeEventListener(PROFILE_EVENT, refresh);
    };
  }, [pathname]);
  return { role, me };
}

/** "Sign in" for visitors, "My account" or "Dashboard" for people who are signed in. */
export function AccountLink() {
  const lang = useLang();
  const t = text[lang];
  const { role } = useAccount();
  const href = role === "admin" ? "/admin" : role ? "/account" : "/login";
  return <Link href={localize(lang, href)}>{role === "admin" ? t.dashboard : role ? t.account : t.login}</Link>;
}

/**
 * The account links in the header. On a wide screen: "Sign in" and "Create account",
 * or the person's photo and first name once signed in, leading to the account page or
 * the dashboard. On a phone the header shows the photo alone, and the menu sheet
 * lists the same link in full.
 */
export function AccountNav({ variant, onNavigate }: { variant: "top" | "sheet"; onNavigate?: () => void }) {
  const lang = useLang();
  const t = text[lang];
  const { role, me } = useAccount();
  const signedIn = role === "admin" ? { href: "/admin", label: t.dashboard } : role ? { href: "/account", label: t.account } : null;
  const firstName = me?.name.trim().split(/\s+/)[0] || "";
  const picture = (size: number) => (me ? <Avatar name={me.name} src={me.avatar} size={size} className="nav-avatar" /> : <Icon name="user" />);

  if (variant === "sheet") {
    const items = signedIn ? [signedIn] : [{ href: "/login", label: t.login }, { href: "/register", label: t.register }];
    return (
      <div className="sheet-account">
        {items.map((item) => (
          <Link key={item.href} className="sheet-link" href={localize(lang, item.href)} onClick={onNavigate}>
            <span className="sheet-account-label">
              {signedIn ? picture(30) : <Icon name="user" />}
              {signedIn && firstName ? (
                <span className="sheet-account-text">
                  {firstName}
                  <small>{item.label}</small>
                </span>
              ) : (
                item.label
              )}
            </span>
            <Icon name="arrow" />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="top-account">
        {signedIn ? (
          <Link className="top-account-link is-signed-in" href={localize(lang, signedIn.href)} title={signedIn.label}>
            {picture(24)}
            <span className="top-account-name">{firstName || signedIn.label}</span>
          </Link>
        ) : (
          <>
            <Link className="top-account-link" href={localize(lang, "/login")}>
              {t.login}
            </Link>
            <Link className="btn btn-sm top-account-btn" href={localize(lang, "/register")}>
              {t.register}
            </Link>
          </>
        )}
      </div>
      <Link className="top-account-icon" href={localize(lang, signedIn ? signedIn.href : "/login")} aria-label={signedIn ? signedIn.label : t.login}>
        {signedIn ? picture(28) : <Icon name="user" />}
      </Link>
    </>
  );
}
