"use client";

import { Link } from "./Link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site, siteFor, whatsappLink } from "@/content/site";
import { stripLang } from "@/lib/i18n";
import { AccountNav } from "./AccountLink";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";
import { useLang, useLocalize } from "./LangProvider";
import { Monogram } from "./Monogram";
import { SearchButton } from "./Search";

const text = {
  en: { home: "home", primary: "Primary", start: "Start a project", close: "Close menu", open: "Open menu", menu: "Menu", contact: "Contact", tools: "Free tools", whatsapp: "Chat on WhatsApp" },
  id: { home: "beranda", primary: "Utama", start: "Mulai proyek", close: "Tutup menu", open: "Buka menu", menu: "Menu", contact: "Kontak", tools: "Alat gratis", whatsapp: "Chat di WhatsApp" },
};

export function Header() {
  const lang = useLang();
  const to = useLocalize();
  const t = text[lang];
  const nav = siteFor(lang).nav;
  const whatsapp = whatsappLink(lang);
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

  const isHome = pathname === "/";
  const sectionOf = (href: string) => href.split("#")[1] || "";
  const sectionIds = nav.map((item) => sectionOf(item.href)).filter(Boolean).join(",");
  const [active, setActive] = useState("");

  // On the home page, light up the menu item of the section that is crossing the middle of the screen.
  useEffect(() => {
    if (!isHome) return;
    const ids = [...sectionIds.split(","), "why", "contact"];
    const targets = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        const current = targets.find((el) => visible.get(el.id));
        setActive(current ? current.id : "");
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, sectionIds]);

  // Deeper pages keep their section lit: /work belongs to Work, /pricing to Packages, /how-it-works to Process, /services/... to Services.
  const deepSection = pathname.startsWith("/services/") ? "services" : pathname === "/work" ? "work" : pathname === "/pricing" ? "pricing" : pathname === "/how-it-works" ? "process" : "";
  const current = isHome ? active : deepSection;
  const markFor = (href: string) => (sectionOf(href) && sectionOf(href) === current ? (isHome ? "location" : "page") : undefined);
  const close = () => setOpen(false);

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
              <Link key={item.href} href={to(item.href)} aria-current={markFor(item.href)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <SearchButton />
          {whatsapp ? (
            <a className="top-wa" href={whatsapp} target="_blank" rel="noopener" aria-label={t.whatsapp} title={t.whatsapp}>
              <Icon name="whatsapp" />
            </a>
          ) : null}
          <LangSwitch className="top-lang" />
          <AccountNav variant="top" />
          <Link className="btn btn-primary btn-sm top-cta" href={to("/#contact")}>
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
          <Link key={item.href} className="sheet-link" href={to(item.href)} aria-current={markFor(item.href)} onClick={close}>
            {item.label}
            <Icon name="arrow" />
          </Link>
        ))}
        <Link className="sheet-link" href={to("/#contact")} aria-current={current === "contact" ? "location" : undefined} onClick={close}>
          {t.contact}
          <Icon name="arrow" />
        </Link>
        <Link className="sheet-link" href={to("/alat")} aria-current={pathname.startsWith("/alat") ? "page" : undefined} onClick={close}>
          {t.tools}
          <Icon name="arrow" />
        </Link>
        <AccountNav variant="sheet" onNavigate={close} />
        <LangSwitch className="sheet-lang" />
        <Link className="btn btn-primary btn-block" href={to("/#contact")} onClick={close}>
          {t.start}
        </Link>
        {whatsapp ? (
          <a className="btn btn-block" href={whatsapp} target="_blank" rel="noopener" onClick={close}>
            <Icon name="whatsapp" />
            {t.whatsapp}
          </a>
        ) : null}
      </nav>
    </>
  );
}
