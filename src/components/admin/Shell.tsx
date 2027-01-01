"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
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
import { adminText } from "./text";

const NAV: { key: keyof (typeof adminText)["en"]["nav"]; href: string; icon: string }[] = [
  { key: "overview", href: "/admin", icon: "chart" },
  { key: "visitors", href: "/admin/visitors", icon: "globe" },
  { key: "briefs", href: "/admin/briefs", icon: "inbox" },
  { key: "chat", href: "/admin/chat", icon: "chat" },
  { key: "whatsapp", href: "/admin/whatsapp", icon: "whatsapp" },
  { key: "instagram", href: "/admin/instagram", icon: "instagram" },
  { key: "users", href: "/admin/users", icon: "users" },
  { key: "settings", href: "/admin/settings", icon: "settings" },
];

/** The dashboard frame: a sidebar on wide screens, a scrolling tab row on phones. */
export function Shell({ lang, user, children, badges }: { lang: Lang; user: { name: string; avatar: string | null }; children: ReactNode; badges?: Partial<Record<string, number>> }) {
  const t = adminText[lang];
  const pathname = stripLang(usePathname() || "/admin");
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  // On a phone the tabs scroll sideways; the open one is brought into view.
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const row = nav.current;
    const tab = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && tab) row.scrollLeft = tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
  }, [pathname]);
  return (
    <div className="dash">
      <aside className="dash-side">
        <Link className="brand dash-brand" href={localize(lang, "/")} aria-label={`${site.name}, ${t.nav.site}`}>
          <Monogram />
          <span className="brand-name">{site.name}</span>
        </Link>
        <p className="dash-kicker">{t.brand}</p>
        <nav ref={nav} className="dash-nav" aria-label={t.brand}>
          {NAV.map((item) => (
            <Link key={item.key} href={localize(lang, item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
              <Icon name={item.icon} />
              <span>{t.nav[item.key]}</span>
              {badges?.[item.key] ? <b className="dash-badge">{badges[item.key]}</b> : null}
            </Link>
          ))}
        </nav>
        <div className="dash-side-foot">
          <Link className="dash-user" href={localize(lang, "/admin/settings")} title={t.nav.settings}>
            <Avatar name={user.name} src={user.avatar} size={30} />
            <span>{user.name}</span>
          </Link>
          <p className="dash-sync" title={t.syncHint}>
            <i />
            {t.sync}
          </p>
          <LangSwitch className="dash-lang" />
          <a className="dash-link" href={localize(lang, "/")}>
            <Icon name="browser" />
            {t.nav.site}
          </a>
          <form action={logoutAction}>
            <input type="hidden" name="lang" value={lang} />
            <button className="dash-link" type="submit">
              <Icon name="logout" />
              {t.nav.logout}
            </button>
          </form>
        </div>
      </aside>
      <div className="dash-main">{children}</div>
      <AutoRefresh />
    </div>
  );
}
