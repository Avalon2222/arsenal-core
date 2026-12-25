"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localize } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const text = {
  en: { login: "Sign in", account: "My account", dashboard: "Dashboard" },
  id: { login: "Masuk", account: "Akun saya", dashboard: "Dashboard" },
};

/**
 * "Sign in" for visitors, "My account" or "Dashboard" for people who are signed in.
 * It reads a plain display cookie set at sign-in; the real check happens on the server.
 */
export function AccountLink() {
  const lang = useLang();
  const t = text[lang];
  const [role, setRole] = useState("");
  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)adfa_role=(admin|member)/);
    setRole(match?.[1] || "");
  }, []);
  const href = role === "admin" ? "/admin" : role ? "/account" : "/login";
  return <Link href={localize(lang, href)}>{role === "admin" ? t.dashboard : role ? t.account : t.login}</Link>;
}
