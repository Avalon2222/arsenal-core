"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { Icon } from "./Icon";
import { Monogram } from "./Monogram";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(pathname);

  // Close the menu when the route changes.
  if (seenPath !== pathname) {
    setSeenPath(pathname);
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
          <Link className="brand" href="/" aria-label={`${site.name}, home`}>
            <Monogram />
            <span className="brand-name">{site.name}</span>
          </Link>
          <nav className="nav" aria-label="Primary">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="btn btn-primary btn-sm top-cta" href="/contact">
            Start a project
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </header>
      <nav className="sheet" id="menu" aria-label="Menu" hidden={!open}>
        {nav.map((item) => (
          <Link key={item.href} className="sheet-link" href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>
            {item.label}
            <Icon name="arrow" />
          </Link>
        ))}
        <Link className="sheet-link" href="/contact" aria-current={isCurrent("/contact") ? "page" : undefined}>
          Contact
          <Icon name="arrow" />
        </Link>
        <Link className="btn btn-primary btn-block" href="/contact">
          Start a project
        </Link>
      </nav>
    </>
  );
}
