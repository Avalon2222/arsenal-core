"use client";

import { useMemo, useState } from "react";
import { ACCESS_NOTE, GROUPS, SERVICE_GROUPS } from "@/content/intake";
import type { GroupId } from "@/content/intake";
import { localize } from "@/lib/i18n";
import type { IconName } from "../Icon";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { Link } from "../Link";
import "./journey.css";

const text = {
  en: {
    every: "Every project",
    ready: "ready",
    of: "of",
    hint: "Tick what you already have. Nothing is required: whatever is missing, we prepare together.",
    start: "Start your brief",
    tabs: "What to prepare, by service",
  },
  id: {
    every: "Semua proyek",
    ready: "siap",
    of: "dari",
    hint: "Centang yang sudah ada. Tidak ada yang wajib: yang belum ada kita siapkan bersama.",
    start: "Mulai brief Anda",
    tabs: "Yang perlu disiapkan, per layanan",
  },
};

const COMMON: GroupId[] = ["business", "brand", "plan", "invoice"];

/** The same lists the brief form asks for, as a checklist someone can tick off before they start. */
export function Prepare({ services }: { services: { slug: string; name: string; icon?: IconName }[] }) {
  const lang = useLang();
  const t = text[lang];
  const tabs = useMemo(
    () => [{ id: "every", name: t.every, icon: "check" as IconName, groups: COMMON }, ...services.filter((service) => (SERVICE_GROUPS as readonly string[]).includes(service.slug)).map((service) => ({ id: service.slug, name: service.name, icon: service.icon ?? ("spark" as IconName), groups: [service.slug as GroupId] }))],
    [services, t.every],
  );
  const [tab, setTab] = useState("every");
  const [done, setDone] = useState<Record<string, boolean>>({});
  const current = tabs.find((item) => item.id === tab) ?? tabs[0]!;
  const groups = current.groups.map((id) => GROUPS.find((group) => group.id === id)).filter((group) => group?.prepare?.length);
  const keys = groups.flatMap((group) => group!.prepare!.map((_, index) => `${group!.id}:${index}`));
  const count = keys.filter((key) => done[key]).length;
  return (
    <div className="prep reveal">
      <div className="prep-tabs" role="tablist" aria-label={t.tabs}>
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === current.id} className="prep-tab" onClick={() => setTab(item.id)}>
            <Icon name={item.icon} />
            {item.name}
          </button>
        ))}
      </div>
      <div className={`prep-body${groups.length < 2 ? " prep-body-one" : ""}`} role="tabpanel">
        {groups.map((group) => (
          <div className="prep-group" key={group!.id}>
            <h3>{group!.title[lang]}</h3>
            <ul>
              {group!.prepare!.map((item, index) => {
                const key = `${group!.id}:${index}`;
                return (
                  <li key={key}>
                    <button type="button" className="prep-item" aria-pressed={Boolean(done[key])} onClick={() => setDone((value) => ({ ...value, [key]: !value[key] }))}>
                      <span className="prep-box" aria-hidden="true">
                        <Icon name="check" />
                      </span>
                      <span>{item[lang]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="prep-foot">
          <p className="prep-count">
            <b>
              {count} {t.of} {keys.length}
            </b>{" "}
            {t.ready}. {t.hint}
          </p>
          <Link className="btn btn-primary" href={localize(lang, current.id === "every" ? "/brief" : `/brief?service=${current.id}`)}>
            {t.start}
            <Icon name="arrow" className="ic-move" />
          </Link>
        </div>
      </div>
      <p className="prep-note">
        <Icon name="lock" />
        <span>{ACCESS_NOTE[lang]}</span>
      </p>
    </div>
  );
}
