"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localize, stripLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const OPTIONS: { lang: Lang; label: string; name: string }[] = [
  { lang: "en", label: "ENG", name: "English" },
  { lang: "id", label: "ID", name: "Bahasa Indonesia" },
];

/** ENG | ID. Links to the same page in the other language. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const pathname = stripLang(usePathname() || "/");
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
          >
            {option.label}
          </Link>
        </span>
      ))}
    </div>
  );
}
