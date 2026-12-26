"use client";

import { Link } from "./Link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { logoutAction } from "@/lib/auth/actions";
import { firstNameOf, useAccount } from "@/lib/auth/me-client";
import { localize } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

const text = {
  en: {
    login: "Sign in",
    register: "Create account",
    account: "My account",
    dashboard: "Dashboard",
    menu: "Account menu",
    admin: "Admin",
    member: "Member",
    signOut: "Sign out",
    items: {
      admin: [
        { href: "/admin", icon: "chart", label: "Dashboard", sub: "Visitors, briefs and chats at a glance" },
        { href: "/admin/briefs", icon: "inbox", label: "Briefs", sub: "Leads waiting for a reply", badge: true },
        { href: "/admin/users", icon: "users", label: "Users", sub: "Everyone with an account" },
        { href: "/admin/settings", icon: "settings", label: "Profile and settings", sub: "Your photo, details and password" },
      ],
      member: [
        { href: "/account", icon: "user", label: "My account", sub: "Your profile, photo and password" },
        { href: "/account#briefs", icon: "inbox", label: "My briefs", sub: "What you sent us and its status" },
        { href: "/#contact", icon: "send", label: "Send a brief", sub: "Tell us about a new project" },
      ],
    },
  },
  id: {
    login: "Masuk",
    register: "Daftar",
    account: "Akun saya",
    dashboard: "Dashboard",
    menu: "Menu akun",
    admin: "Admin",
    member: "Anggota",
    signOut: "Keluar",
    items: {
      admin: [
        { href: "/admin", icon: "chart", label: "Dashboard", sub: "Pengunjung, brief, dan chat sekilas" },
        { href: "/admin/briefs", icon: "inbox", label: "Brief", sub: "Calon klien yang menunggu balasan", badge: true },
        { href: "/admin/users", icon: "users", label: "Pengguna", sub: "Semua pemilik akun" },
        { href: "/admin/settings", icon: "settings", label: "Profil dan pengaturan", sub: "Foto, data diri, dan kata sandi Anda" },
      ],
      member: [
        { href: "/account", icon: "user", label: "Akun saya", sub: "Profil, foto, dan kata sandi Anda" },
        { href: "/account#briefs", icon: "inbox", label: "Brief saya", sub: "Yang Anda kirim dan statusnya" },
        { href: "/#contact", icon: "send", label: "Kirim brief", sub: "Ceritakan proyek baru Anda" },
      ],
    },
  },
};

type Item = { href: string; icon: string; label: string; sub: string; badge?: boolean };

/** "Sign in" for visitors, "My account" or "Dashboard" for people who are signed in. */
export function AccountLink() {
  const lang = useLang();
  const t = text[lang];
  const { role } = useAccount();
  const href = role === "admin" ? "/admin" : role ? "/account" : "/login";
  return <Link href={localize(lang, href)}>{role === "admin" ? t.dashboard : role ? t.account : t.login}</Link>;
}

/** True on devices with a mouse, where the menu may open on hover. Touch screens only open it on tap. */
function canHover(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * The account links in the header. On a wide screen: "Sign in" and "Create account",
 * or the person's photo and first name once signed in, which opens a menu on hover or
 * click with the pages for their role. On a phone the header shows the photo alone
 * and the same menu opens under the bar; the menu sheet lists the link in full too.
 */
export function AccountNav({ variant, onNavigate }: { variant: "top" | "sheet"; onNavigate?: () => void }) {
  const lang = useLang();
  const t = text[lang];
  const pathname = usePathname();
  const { role, me } = useAccount();
  const signedIn = role === "admin" ? { href: "/admin", label: t.dashboard } : role ? { href: "/account", label: t.account } : null;
  const firstName = me ? firstNameOf(me.name) : "";
  const picture = (size: number) => (me ? <Avatar name={me.name} src={me.avatar} size={size} className="nav-avatar" /> : <Icon name="user" />);

  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuId = useId();
  const close = useCallback(() => setOpen(false), []);

  // Closes on a click elsewhere, on Escape, and on navigation.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!host.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        host.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  useEffect(() => close(), [pathname, close]);

  const hoverIn = () => {
    if (!canHover() || !signedIn) return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setOpen(true);
  };
  const hoverOut = () => {
    if (!canHover()) return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(close, 220);
  };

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

  if (!signedIn) {
    return (
      <>
        <div className="top-account">
          <Link className="top-account-link" href={localize(lang, "/login")}>
            {t.login}
          </Link>
          <Link className="btn btn-sm top-account-btn" href={localize(lang, "/register")}>
            {t.register}
          </Link>
        </div>
        <Link className="top-account-icon" href={localize(lang, "/login")} aria-label={t.login}>
          <Icon name="user" />
        </Link>
      </>
    );
  }

  const items: Item[] = text[lang].items[role === "admin" ? "admin" : "member"];
  // With a mouse the menu is already open from the hover, so a click keeps it open; a tap toggles it.
  const trigger = { "aria-haspopup": "menu" as const, "aria-expanded": open, "aria-controls": menuId, onClick: () => setOpen((value) => (canHover() ? true : !value)) };
  return (
    <div ref={host} className={`account-host${open ? " is-open" : ""}`} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
      <div className="top-account">
        <button type="button" className="top-account-link is-signed-in" title={t.menu} {...trigger}>
          {picture(24)}
          <span className="top-account-name">{firstName || signedIn.label}</span>
          <Icon name="chevron" className="account-chevron" />
        </button>
      </div>
      <button type="button" className="top-account-icon" aria-label={t.menu} {...trigger}>
        {picture(28)}
      </button>
      {open ? (
        <div className="account-menu" id={menuId} role="menu" aria-label={t.menu}>
          <Link className="account-menu-head" role="menuitem" href={localize(lang, role === "admin" ? "/admin/settings" : "/account")}>
            {me ? <Avatar name={me.name} src={me.avatar} size={46} /> : <span className="avatar avatar-initials" style={{ width: 46, height: 46 }} />}
            <span className="account-menu-who">
              <b>{me?.name || signedIn.label}</b>
              <small>{me?.email || ""}</small>
            </span>
            <span className={`account-menu-role${role === "admin" ? " is-admin" : ""}`}>{role === "admin" ? t.admin : t.member}</span>
          </Link>
          <div className="account-menu-list">
            {items.map((item) => (
              <Link key={item.href} className="account-menu-item" role="menuitem" href={localize(lang, item.href)}>
                <Icon name={item.icon} />
                <span>
                  {item.label}
                  <small>{item.sub}</small>
                </span>
                {item.badge && me?.briefs ? <b className="account-menu-badge">{me.briefs}</b> : <Icon name="arrow" className="account-menu-go" />}
              </Link>
            ))}
          </div>
          <form action={logoutAction} className="account-menu-foot">
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className="account-menu-item" role="menuitem">
              <Icon name="logout" />
              <span>{t.signOut}</span>
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
