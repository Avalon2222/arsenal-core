"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site, siteFor } from "@/content/site";
import { stripLang } from "@/lib/i18n";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";
import { useLang, useLocalize } from "./LangProvider";
import { Monogram } from "./Monogram";

const text = {
  en: { home: "home", primary: "Primary", start: "Start a project", close: "Close menu", open: "Open menu", menu: "Menu", contact: "Contact" },
  id: { home: "beranda", primary: "Utama", start: "Mulai proyek", close: "Tutup menu", open: "Buka menu", menu: "Menu", contact: "Kontak" },
};

export function Header() {
  const lang = useLang();
  const to = useLocalize();
  const t = text[lang];
  const nav = siteFor(lang).nav;
  const rawPath = usePathname();
  const pathname = stripLang(rawPath);
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(rawPath);

  // Close the menu when the route changes.
  if (seenPath !== rawPath) {
    setSeenPath(rawPath);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 860px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" href={to("/")} aria-label={`${site.name}, ${t.home}`}>
            <Monogram />
            <span className="brand-name">{site.name}</span>
          </Link>
          <nav className="nav" aria-label={t.primary}>
            {nav.map((item) => (
              <Link key={item.href} href={to(item.href)} aria-current={isCurrent(item.href) ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
          <LangSwitch className="top-lang" />
          <Link className="btn btn-primary btn-sm top-cta" href={to("/contact")}>
            {t.start}
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? t.close : t.open}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </header>
      <nav className="sheet" id="menu" aria-label={t.menu} hidden={!open}>
        {nav.map((item) => (
          <Link key={item.href} className="sheet-link" href={to(item.href)} aria-current={isCurrent(item.href) ? "page" : undefined}>
            {item.label}
            <Icon name="arrow" />
          </Link>
        ))}
        <Link className="sheet-link" href={to("/contact")} aria-current={isCurrent("/contact") ? "page" : undefined}>
          {t.contact}
          <Icon name="arrow" />
        </Link>
        <LangSwitch className="sheet-lang" />
        <Link className="btn btn-primary btn-block" href={to("/contact")}>
          {t.start}
        </Link>
      </nav>
    </>
  );
}
