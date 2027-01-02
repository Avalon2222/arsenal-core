"use client";

import { usePathname } from "next/navigation";
import { Bone, Bones } from "@/components/Bones";
import { useLang } from "@/components/LangProvider";
import { stripLang } from "@/lib/i18n";
import { PageHead } from "./PageHead";
import { NAV } from "./Shell";
import type { NavKey } from "./Shell";
import { adminText, inboxText } from "./text";

const times = (count: number) => Array.from({ length: count }, (_, index) => index);
/** Widths that vary a little, so a column of lines reads as text and not as a fence. */
const WIDTHS = ["72%", "54%", "64%", "46%", "80%", "58%"];
const width = (index: number) => WIDTHS[index % WIDTHS.length];

/** What a dashboard page looks like before its numbers are in. Each kind of page keeps its own outline, so nothing jumps when they arrive. */
export function PageBones() {
  const lang = useLang();
  const t = adminText[lang];
  const path = stripLang(usePathname() || "/admin");
  const key: NavKey = NAV.flatMap((group) => group.items).find((item) => item.href !== "/admin" && path.startsWith(item.href))?.key ?? "overview";
  const head: Record<NavKey, { title: string; lead?: string }> = {
    overview: { title: t.nav.overview },
    visitors: { title: t.nav.visitors },
    briefs: t.briefs,
    projects: t.projects,
    chat: t.chat,
    whatsapp: inboxText(lang, "whatsapp"),
    instagram: inboxText(lang, "instagram"),
    users: t.users,
    settings: t.settings,
  };
  return (
    <>
      <PageHead title={head[key].title} lead={head[key].lead} />
      <Bones label={t.visits.loading}>{outline(key)}</Bones>
    </>
  );
}

function outline(key: NavKey) {
  switch (key) {
    case "briefs":
      return (
        <div className="board">
          {[3, 2, 2, 1, 2].map((cards, column) => (
            <div key={column} className="column" data-tab={column === 0 || undefined}>
              <Bone w="44%" h={13} className="bone-title" />
              <div className="bone-stack">
                {times(cards).map((card) => (
                  <Bone key={card} h={card % 2 ? 84 : 104} className="bone-card" />
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case "projects":
      return (
        <div className="projects">
          {times(3).map((index) => (
            <div key={index} className="project">
              <Bone w={width(index)} h={18} />
              <Bone h={10} />
              <Lines count={3} />
            </div>
          ))}
        </div>
      );
    case "chat":
    case "whatsapp":
    case "instagram":
      return (
        <>
          <div className="tiles tiles-4 wa-tiles">
            <Tiles count={4} />
          </div>
          <div className="wa">
            <div className="wa-list">
              {times(6).map((index) => (
                <div key={index} className="bone-row">
                  <Bone w={width(index)} h={13} />
                  <Bone w="86%" h={11} />
                </div>
              ))}
            </div>
            <div className="wa-chat wa-pick" />
          </div>
        </>
      );
    case "users":
      return (
        <div className="table-wrap">
          {times(6).map((index) => (
            <div key={index} className="bone-row bone-person">
              <Bone w={34} h={34} round />
              <Bone w={`calc(${width(index)} * 0.5)`} h={13} />
            </div>
          ))}
        </div>
      );
    case "settings":
      return (
        <div className="settings-grid">
          <Box lines={7} />
          <div className="settings-stack">
            <Box lines={3} />
            <Box lines={2} />
          </div>
        </div>
      );
    case "visitors":
      return (
        <div className="grid">
          <Box span={3} chart />
          <Box span={2} lines={6} />
          <Box lines={6} />
        </div>
      );
    default:
      return (
        <>
          <div className="today">
            <div>
              <Bone w={150} h={13} />
              <Bone w="min(420px, 88%)" h={34} className="bone-title" />
              <Lines count={3} />
            </div>
          </div>
          <div className="grid grid-duo">
            <Box lines={4} />
            <Box lines={4} />
          </div>
          <div className="section-bar">
            <Bone w={170} h={24} />
          </div>
          <div className="kpis">
            <Tiles count={6} />
          </div>
          <div className="grid">
            <Box span={2} chart />
            <Box lines={5} />
          </div>
        </>
      );
  }
}

function Lines({ count }: { count: number }) {
  return (
    <div className="bone-stack">
      {times(count).map((index) => (
        <Bone key={index} w={width(index)} />
      ))}
    </div>
  );
}

function Tiles({ count }: { count: number }) {
  return times(count).map((index) => (
    <div key={index} className="tile">
      <Bone w="58%" h={11} />
      <Bone w="36%" h={26} className="bone-value" />
    </div>
  ));
}

function Box({ span = 1, lines = 0, chart = false }: { span?: 1 | 2 | 3; lines?: number; chart?: boolean }) {
  return (
    <div className={`card card-span-${span}`}>
      <Bone w="38%" h={14} className="bone-title" />
      {chart ? <Bone h={220} className="bone-card" /> : <Lines count={lines} />}
    </div>
  );
}
