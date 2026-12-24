"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/**
 * The table of contents of the studio profile. On wide screens it stays beside the article
 * and marks the section being read; on small screens it is a list that opens on tap.
 * It also highlights a source in the reference list when its numbered note is clicked.
 */
export function ProfileToc({ title, items }: { title: string; items: Item[] }) {
  const [active, setActive] = useState("");
  const ids = items.map((item) => item.id).join(",");

  useEffect(() => {
    const targets = ids
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (targets.length === 0) return;
    // The section whose heading last passed the upper part of the screen is the one being read.
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = "";
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= line) current = target.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  // A numbered note jumps to its source; mark that source so it is easy to find in the list.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.(".pf-cite a");
      if (!(link instanceof HTMLAnchorElement)) return;
      const source = document.getElementById(link.hash.slice(1));
      if (!source) return;
      document.querySelectorAll(".pf-refs .is-hit").forEach((el) => el.classList.remove("is-hit"));
      source.classList.add("is-hit");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const list = (
    <ol>
      {items.map((item, index) => (
        <li key={item.id}>
          <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            <span aria-hidden="true">{index + 1}</span>
            {item.label}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className="pf-toc pf-toc-side" aria-label={title}>
        <p className="pf-toc-title">{title}</p>
        {list}
      </nav>
      <details className="pf-toc pf-toc-fold">
        <summary>{title}</summary>
        <nav aria-label={title}>{list}</nav>
      </details>
    </>
  );
}
