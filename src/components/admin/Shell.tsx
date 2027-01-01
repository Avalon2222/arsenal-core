"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { Icon } from "@/components/Icon";
import { Monogram } from "@/components/Monogram";
import { LangSwitch } from "@/components/LangSwitch";
import { logoutAction } from "@/lib/auth/actions";
import { site } from "@/content/site";
import { localize, stripLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { Modal } from "./Modal";
import { Alerts } from "./Alerts";
import { Palette } from "./Palette";
import { adminText } from "./text";

export type NavKey = "overview" | "briefs" | "projects" | "visitors" | "chat" | "whatsapp" | "instagram" | "users" | "settings";
export type NavItem = { key: NavKey; href: string; icon: string };

export const NAV: { group: "studio" | "talk" | "site"; items: NavItem[] }[] = [
  {
    group: "studio",
    items: [
      { key: "overview", href: "/admin", icon: "arch" },
      { key: "briefs", href: "/admin/briefs", icon: "inbox" },
      { key: "projects", href: "/admin/projects", icon: "flow" },
    ],
  },
  {
    group: "talk",
    items: [
      { key: "whatsapp", href: "/admin/whatsapp", icon: "whatsapp" },
      { key: "instagram", href: "/admin/instagram", icon: "instagram" },
      { key: "chat", href: "/admin/chat", icon: "chat" },
    ],
  },
  {
    group: "site",
    items: [
      { key: "visitors", href: "/admin/visitors", icon: "globe" },
      { key: "users", href: "/admin/users", icon: "users" },
      { key: "settings", href: "/admin/settings", icon: "settings" },
    ],
  },
];

/** What fits under a thumb. Everything else is behind "Menu". */
const TABS: NavKey[] = ["overview", "briefs", "whatsapp", "instagram"];

export type Badges = Partial<Record<NavKey, number>>;

/** The dashboard frame: a sidebar on wide screens, a bar at the bottom with the daily pages on phones. */
export function Shell({ lang, user, children, badges = {} }: { lang: Lang; user: { name: string; avatar: string | null }; children: ReactNode; badges?: Badges }) {
  const t = adminText[lang];
  const pathname = stripLang(usePathname() || "/admin");
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const items = NAV.flatMap((group) => group.items);
  const link = (item: NavItem) => (
    <Link key={item.key} href={localize(lang, item.href)} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setMenu(false)}>
      <Icon name={item.icon} />
      <span>{t.nav[item.key]}</span>
      {badges[item.key] ? <b className="dash-badge">{badges[item.key]}</b> : null}
    </Link>
  );
  const groups = NAV.map((group) => (
    <div key={group.group} className="dash-group">
      <p>{t.groups[group.group]}</p>
      {group.items.map(link)}
    </div>
  ));
  const foot = (
    <div className="dash-foot">
      <Link className="dash-user" href={localize(lang, "/admin/settings")} title={t.nav.settings} onClick={() => setMenu(false)}>
        <Avatar name={user.name} src={user.avatar} size={34} />
        <span>
          <b>{user.name}</b>
          <small title={t.syncHint}>
            <i /> {t.sync}
          </small>
        </span>
      </Link>
      <div className="dash-foot-row">
        <LangSwitch className="dash-lang" />
        <a href={localize(lang, "/")} title={t.nav.site} aria-label={t.nav.site}>
          <Icon name="browser" />
        </a>
        <form action={logoutAction}>
          <input type="hidden" name="lang" value={lang} />
          <button type="submit" title={t.nav.logout} aria-label={t.nav.logout}>
            <Icon name="logout" />
          </button>
        </form>
      </div>
    </div>
  );
  const elsewhere = items.filter((item) => !TABS.includes(item.key));
  // Only the browser knows the keyboard, so the shortcut appears once the page is there.
  const [shortcut, setShortcut] = useState("");
  useEffect(() => setShortcut(/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"), []);
  return (
    <div className="dash">
      <aside className="dash-side">
        <a className="brand dash-brand" href={localize(lang, "/")} title={t.nav.site} aria-label={`${site.name}, ${t.nav.site}`}>
          <Monogram />
          <span className="brand-name">{site.name}</span>
        </a>
        <button type="button" className="dash-search" onClick={() => setPalette(true)} aria-label={t.palette.button}>
          <Icon name="search" />
          <span>{t.palette.button}</span>
          {shortcut ? <kbd>{shortcut}</kbd> : null}
        </button>
        <nav className="dash-nav" aria-label={t.brand}>
          {groups}
        </nav>
        {foot}
      </aside>
      <main className="dash-main">{children}</main>
      <nav className="dash-tabs" aria-label={t.brand}>
        {items.filter((item) => TABS.includes(item.key)).map(link)}
        <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" data-on={elsewhere.some((item) => isActive(item.href)) || undefined}>
          <Icon name="menu" />
          <span>{t.menu}</span>
        </button>
      </nav>
      <Modal open={menu} onClose={() => setMenu(false)} label={t.menu}>
        <div className="dash-sheet">
          <nav className="dash-nav" aria-label={t.menu}>
            {groups}
          </nav>
          {foot}
        </div>
      </Modal>
      <Palette open={palette} onClose={() => setPalette(false)} lang={lang} />
      <Alerts lang={lang} badges={badges} />
      <AutoRefresh />
    </div>
  );
}
