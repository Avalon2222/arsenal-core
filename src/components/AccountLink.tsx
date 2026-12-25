"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localize } from "@/lib/i18n";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

const text = {
  en: { login: "Sign in", register: "Create account", account: "My account", dashboard: "Dashboard" },
  id: { login: "Masuk", register: "Daftar", account: "Akun saya", dashboard: "Dashboard" },
};

type Role = "" | "member" | "admin";

/** The role from the plain display cookie set at sign-in. The real check happens on the server. */
function useAccountRole(): Role {
  const [role, setRole] = useState<Role>("");
  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)adfa_role=(admin|member)/);
    setRole((match?.[1] as Role) || "");
  }, []);
  return role;
}

/** "Sign in" for visitors, "My account" or "Dashboard" for people who are signed in. */
export function AccountLink() {
  const lang = useLang();
  const t = text[lang];
  const role = useAccountRole();
  const href = role === "admin" ? "/admin" : role ? "/account" : "/login";
  return <Link href={localize(lang, href)}>{role === "admin" ? t.dashboard : role ? t.account : t.login}</Link>;
}

/**
 * The account links in the header. On a wide screen: "Sign in" and "Create account",
 * or one link to the account or dashboard once signed in. On a phone the header shows
 * one icon, and the menu sheet lists the same links in full.
 */
export function AccountNav({ variant, onNavigate }: { variant: "top" | "sheet"; onNavigate?: () => void }) {
  const lang = useLang();
  const t = text[lang];
  const role = useAccountRole();
  const signedIn = role === "admin" ? { href: "/admin", label: t.dashboard } : role ? { href: "/account", label: t.account } : null;

  if (variant === "sheet") {
    const items = signedIn ? [signedIn] : [{ href: "/login", label: t.login }, { href: "/register", label: t.register }];
    return (
      <div className="sheet-account">
        {items.map((item) => (
          <Link key={item.href} className="sheet-link" href={localize(lang, item.href)} onClick={onNavigate}>
            <span className="sheet-account-label">
              <Icon name="user" />
              {item.label}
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
          <Link className="top-account-link is-signed-in" href={localize(lang, signedIn.href)}>
            <Icon name="user" />
            {signedIn.label}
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
        <Icon name="user" />
      </Link>
    </>
  );
}
