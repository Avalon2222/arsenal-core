"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PROFILE_EVENT } from "./events";

export type Role = "" | "member" | "admin";
export type Me = { name: string; email: string; company: string; role: Role; avatar: string | null; briefs: number };

/** The role from the plain display cookie set at sign-in. The real check happens on the server. */
export function readRole(): Role {
  const match = document.cookie.match(/(?:^|;\s*)adfa_role=(admin|member)/);
  return (match?.[1] as Role) || "";
}

let mePromise: Promise<Me | null> | null = null;
let meFor = "";

/** Name, photo and role of the signed-in person, fetched once per sign-in and shared by the header, the assistant and the brief form. */
export function fetchMe(): Promise<Me | null> {
  const cookie = document.cookie.match(/(?:^|;\s*)adfa_role=([^;]*)/)?.[0] || "";
  if (meFor !== cookie) mePromise = null;
  meFor = cookie;
  mePromise ??= fetch("/api/me", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : { user: null }))
    .then((body: { user?: Me | null }) => body.user ?? null)
    .catch(() => null);
  return mePromise;
}

/** The person's first name, for a greeting. */
export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] || "";
}

/**
 * Who is signed in: the role at once from the cookie, the name and photo a moment
 * later. Read again on every navigation, because signing in or out moves the page
 * without reloading the header, and again after the profile form saves.
 */
export function useAccount(): { role: Role; me: Me | null } {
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
