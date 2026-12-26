"use client";

import { Link } from "./Link";
import { usePathname, useRouter } from "next/navigation";
import { localize, stripLang } from "@/lib/i18n";
import { expectLanding } from "@/lib/landing";
import { rememberLang } from "@/lib/langPref";
import type { Lang } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const OPTIONS: { lang: Lang; label: string; name: string }[] = [
  { lang: "en", label: "ENG", name: "English" },
  { lang: "id", label: "ID", name: "Bahasa Indonesia" },
];

/** The home-page section crossing the middle of the screen, if any. */
function sectionInView(): string {
  const middle = window.innerHeight / 2;
  const section = Array.from(document.querySelectorAll<HTMLElement>("main section[id]")).find((element) => {
    const box = element.getBoundingClientRect();
    return box.top <= middle && box.bottom > middle;
  });
  return section?.id || "";
}

/**
 * ENG | ID. Links to the same page in the other language. On the one-page home the
 * reader stays on the section they were reading, since the two languages differ in length.
 */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const router = useRouter();
  const pathname = stripLang(usePathname() || "/");
  const onHome = pathname === "/";
  return (
    <div className={`lang-switch ${className}`.trim()} role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
      {OPTIONS.map((option, index) => (
        <span key={option.lang} className="lang-item">
          {index > 0 ? (
            <span className="lang-sep" aria-hidden="true">
              |
            </span>
          ) : null}
          <Link
            href={localize(option.lang, pathname)}
            hrefLang={option.lang}
            lang={option.lang}
            aria-label={option.name}
            aria-current={option.lang === lang ? "true" : undefined}
            className={option.lang === lang ? "is-active" : undefined}
            scroll={false}
            onClick={(event) => {
              rememberLang(option.lang);
              if (!onHome || option.lang === lang || event.metaKey || event.ctrlKey || event.shiftKey) return;
              const section = sectionInView();
              if (!section) return;
              event.preventDefault();
              expectLanding(section);
              router.push(`${localize(option.lang, "/")}#${section}`);
            }}
          >
            {option.label}
          </Link>
        </span>
      ))}
    </div>
  );
}
