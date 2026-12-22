"use client";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { useRef, useState } from "react";
import type { WorkItem } from "@/content/work";
import assistantEn from "@/images/flagship/assistant-en.webp";
import assistantId from "@/images/flagship/assistant-id.webp";
import estimateEn from "@/images/flagship/estimate-en.webp";
import estimateId from "@/images/flagship/estimate-id.webp";
import tallDepth from "@/images/flagship/house-tall-depth.png";
import tallInk from "@/images/flagship/house-tall-ink.webp";
import tallColor from "@/images/flagship/house-tall.webp";
import wideColorSmall from "@/images/flagship/house-wide-1440.webp";
import wideColor from "@/images/flagship/house-wide-2400.webp";
import wideDepth from "@/images/flagship/house-wide-depth.png";
import wideInk from "@/images/flagship/house-wide-ink.webp";
import interiorSmall from "@/images/flagship/interior-1440.webp";
import interiorLarge from "@/images/flagship/interior-2400.webp";
import interiorDepth from "@/images/flagship/interior-depth.png";
import trackingEn from "@/images/flagship/tracking-en.webp";
import trackingId from "@/images/flagship/tracking-id.webp";
import type { FilmSource } from "@/scene/film";
import { clamp01, smooth, span, useScrollFilm } from "@/scene/useScrollFilm";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { useLang, useLocalize } from "./LangProvider";
import "./flagship.css";

type Shot = FilmSource & {
  /** Ground level and top of the roof in the picture (v from the top), for the height labels. */
  ground: number;
  roof: number;
};

const HOUSE_METRES = 7.8;

/** Small screens get the lighter pictures. */
function shots(): { wide: Shot; tall: Shot } {
  const large = window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.75) > 1600;
  const interior = { color: (large ? interiorLarge : interiorSmall).src, depth: interiorDepth.src, aspect: 1.5 };
  return {
    wide: {
      color: (large ? wideColor : wideColorSmall).src,
      ink: wideInk.src,
      depth: wideDepth.src,
      aspect: 16 / 9,
      relief: 2.5,
      floor: { v: 0.654, horizon: 0.566 },
      anchor: { u: 0.5, v: 0.56 },
      door: { u0: 0.4713, v0: 0.4706, u1: 0.529, v1: 0.651, leaves: [{ from: 0, to: 1, hinge: 0.2 }] },
      interior,
      ground: 0.654,
      roof: 0.171,
    },
    tall: {
      color: tallColor.src,
      ink: tallInk.src,
      depth: tallDepth.src,
      aspect: 9 / 16,
      relief: 2.2,
      floor: { v: 0.662, horizon: 0.599 },
      anchor: { u: 0.5, v: 0.58 },
      door: {
        u0: 0.4157,
        v0: 0.4982,
        u1: 0.5843,
        v1: 0.6574,
        leaves: [
          { from: 0, to: 0.5, hinge: 0 },
          { from: 0.5, to: 1, hinge: 1 },
        ],
      },
      interior,
      ground: 0.66,
      roof: 0.237,
    },
  };
}

/** The five parts of the scene: where each one starts, and where its button scrolls to. */
const STAGES = [
  { from: 0, jump: 0 },
  { from: 0.13, jump: 0.185 },
  { from: 0.255, jump: 0.315 },
  { from: 0.43, jump: 0.58 },
  { from: 0.8, jump: 0.94 },
];

const text = {
  en: {
    main: "Main project",
    concept: "Concept project",
    conceptHint: "A demo built for a fictional business",
    open: "Open the live site",
    skip: "Skip to the other projects",
    hint: "Scroll to build the house.",
    hintLens: "Move your cursor to look ahead.",
    stages: ["Drawing", "Structure", "Finish", "Door", "Inside"],
    stagesLabel: "Parts of the scene",
    notes: [
      { title: "It starts as a drawing.", body: "The visitor scrolls, and the page starts to build. Nothing to click, nothing to explain." },
      { title: "Then the structure goes up.", body: "Two level lines climb the facade at the speed of your scroll. Scroll back and the house comes down again." },
      { title: "Lights on, garden in.", body: "It is not a video. The browser draws every frame from one picture, and the whole scene weighs about 1 MB." },
    ],
    doneTitle: "Built in one scroll.",
    doneBody: "The drawing is still there, right under the lens.",
    enter: "Come on in.",
    insideTitle: "Behind the door, a website that works.",
    insideBody: "The entrance gets people to stay. These three get them to call.",
    features: [
      { name: "Cost estimator", body: "Type, area, floors, finish: a cost range, a schedule and payment stages in seconds.", alt: "Cost estimator with building type, floor area and specification on the left and the cost breakdown on the right" },
      { name: "Project tracker", body: "Owners enter a code and see progress against plan, week by week.", alt: "Project tracking dashboard with progress figures, an S-curve and milestones" },
      { name: "AI assistant", body: "One sentence about the house becomes an estimate, day or night.", alt: "Chat assistant answering a question about a two-storey house with an estimate card" },
    ],
    featuresLabel: "What the website does",
    tryIt: "Try it live",
    want: "I want one like this",
  },
  id: {
    main: "Proyek utama",
    concept: "Proyek konsep",
    conceptHint: "Demo yang dibuat untuk bisnis fiktif",
    open: "Buka website-nya",
    skip: "Langsung ke proyek lainnya",
    hint: "Scroll untuk membangun rumahnya.",
    hintLens: "Gerakkan kursor untuk mengintip hasil jadinya.",
    stages: ["Gambar", "Struktur", "Finishing", "Pintu", "Interior"],
    stagesLabel: "Bagian adegan",
    notes: [
      { title: "Mulai dari gambar kerja.", body: "Pengunjung cukup scroll, dan halamannya mulai membangun. Tidak perlu klik, tidak perlu penjelasan." },
      { title: "Lalu strukturnya naik.", body: "Dua garis level memanjat fasad mengikuti kecepatan scroll Anda. Scroll balik, dan rumahnya kembali jadi gambar." },
      { title: "Lampu menyala, taman jadi.", body: "Ini bukan video. Browser menggambar setiap frame dari satu gambar, dan seluruh adegannya cuma sekitar 1 MB." },
    ],
    doneTitle: "Jadi dalam satu scroll.",
    doneBody: "Gambar kerjanya masih ada, tepat di balik lensa.",
    enter: "Silakan masuk.",
    insideTitle: "Di balik pintunya, website yang bekerja.",
    insideBody: "Pintu masuknya bikin orang betah. Tiga hal ini yang bikin mereka menghubungi.",
    features: [
      { name: "Kalkulator biaya", body: "Jenis, luas, lantai, spesifikasi: kisaran biaya, jadwal, dan termin langsung keluar.", alt: "Kalkulator biaya dengan jenis bangunan, luas, dan spesifikasi di kiri serta rincian biaya di kanan" },
      { name: "Pantau proyek", body: "Pemilik rumah memasukkan kode, lalu melihat progres dan rencananya minggu demi minggu.", alt: "Dasbor pantau proyek dengan angka progres, kurva S, dan tonggak pekerjaan" },
      { name: "Asisten AI", body: "Satu kalimat soal rumah impian langsung jadi estimasi, siang atau malam.", alt: "Asisten chat menjawab pertanyaan soal rumah dua lantai dengan kartu estimasi" },
    ],
    featuresLabel: "Yang bisa dilakukan website-nya",
    tryIt: "Coba langsung",
    want: "Saya mau yang seperti ini",
  },
};

const previews: { icon: IconName; path: string; shot: Record<"en" | "id", StaticImageData> }[] = [
  { icon: "chart", path: "&jenis=rumah&luas=200&lantai=2#estimasi", shot: { en: estimateEn, id: estimateId } },
  { icon: "clock", path: "&kode=SW-2502#pantau", shot: { en: trackingEn, id: trackingId } },
  { icon: "chat", path: "", shot: { en: assistantEn, id: assistantId } },
];

/**
 * The main project, shown the way its own website opens: a full-screen scene that builds a
 * house as you scroll, opens the door and ends inside, where the features of the site are.
 * Without WebGL, without JavaScript or with reduced motion it is a picture and a text.
 */
export function Flagship({ item, skipTo }: { item: WorkItem; skipTo: string }) {
  const lang = useLang();
  const to = useLocalize();
  const t = text[lang];
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fronts = useRef({ a: 0, b: 0, dolly: 0 });
  const [picked, setPicked] = useState(0);
  const liveUrl = (path: string) => `${item.live}/?lang=${lang}${path}`;

  const { ready, failed } = useScrollFilm<Shot>({
    root: wrap,
    canvas,
    shots,
    frame: ({ p, now, born }) => {
      const intro = born ? clamp01((now - born) / 2200) : 0;
      const frontA = span(p, 0.035, 0.275) * 1.03;
      const frontB = span(p, 0.125, 0.375) * 1.03;
      const dolly = span(p, 0.44, 0.78);
      fronts.current = { a: frontA, b: frontB, dolly };

      const stage = STAGES.findLastIndex((part) => p >= part.from);
      wrap.current!.querySelectorAll<HTMLElement>("[data-step]").forEach((step, index) => {
        const fill = span(p, STAGES[index]!.from, STAGES[index + 1]?.from ?? 0.96);
        step.style.setProperty("--fill", fill.toFixed(3));
        step.classList.toggle("is-on", index === stage);
      });

      return {
        sketch: Math.max(smooth(intro), span(p, 0, 0.03)),
        frontA,
        frontB,
        dolly,
        open: span(p, 0.5, 0.64),
        through: span(p, 0.765, 0.82),
        inside: span(p, 0.8, 1),
      };
    },
    lens: (p) => ({ open: 1 - smooth(span(p, 0.44, 0.475)), wander: p < 0.03 || (p > 0.385 && p < 0.46) }),
    after: ({ film, shot }) => {
      const place = (name: string, front: number) => {
        const node = wrap.current?.querySelector<HTMLElement>(`[data-level=${name}]`);
        if (!node) return;
        const shown = front > 0.004 && front < 0.999 && fronts.current.dolly === 0;
        node.style.opacity = shown ? "1" : "0";
        if (!shown) return;
        const ground = 1 - shot.ground;
        const metres = ((front - ground) / (1 - shot.roof - ground)) * HOUSE_METRES;
        node.style.transform = `translate3d(0, ${Math.round(film.project(0.5, 1 - front).y)}px, 0)`;
        node.textContent = `EL ${metres >= 0 ? "+" : "−"}${Math.abs(metres).toFixed(2)} m`;
      };
      place("a", fronts.current.a);
      place("b", fronts.current.b);
    },
  });

  const jump = (index: number) => {
    const host = wrap.current;
    if (!host) return;
    const top = host.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.ceil(top + (host.offsetHeight - window.innerHeight) * STAGES[index]!.jump), behavior: "smooth" });
  };

  const feature = t.features[picked]!;
  return (
    <div className={`flag${ready ? " is-ready" : ""}${failed ? " is-flat" : ""}`} ref={wrap}>
      <div className="flag-stage">
        <Image className="flag-still" src={wideColorSmall} alt={item.imageAlt ?? ""} sizes="100vw" />
        <canvas ref={canvas} className="flag-canvas" aria-hidden="true" />
        <div className="flag-shade" aria-hidden="true" />
        <span className="flag-level flag-level-a" data-level="a" aria-hidden="true" />
        <span className="flag-level flag-level-b" data-level="b" aria-hidden="true" />

        <div className="flag-safe">
          <div className="flag-veil" data-band="-1,-0.5,0.035,0.08" aria-hidden="true" />
          <div className="flag-title" data-band="-1,-0.5,0.035,0.08">
            <p className="kicker">
              <span className="flag-main">{t.main}</span>
              <span className="concept-tag" title={t.conceptHint}>
                {t.concept}
              </span>
              <span className="flag-kind">{item.kind}</span>
            </p>
            <h3>{item.title}</h3>
            <p className="flag-hook">{item.hook}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href={liveUrl("")} target="_blank" rel="noopener">
                {t.open}
                <Icon name="arrow-up" />
              </a>
              <a className="btn flag-skip" href={`#${skipTo}`}>
                {t.skip}
                <Icon name="arrow-down" />
              </a>
            </div>
            <p className="flag-hint">
              <i aria-hidden="true" />
              <span>
                {t.hint} <span className="flag-hint-lens">{t.hintLens}</span>
              </span>
            </p>
          </div>

          {t.notes.map((note, index) => {
            const [from, until] = [
              [0.055, 0.125],
              [0.15, 0.24],
              [0.27, 0.36],
            ][index]!;
            return (
              <div key={note.title} className="flag-note" data-band={`${from},${from! + 0.025},${until},${until! + 0.022}`}>
                <p className="flag-num">
                  0{index + 1} / {t.stages[index]}
                </p>
                <h4>{note.title}</h4>
                <p>{note.body}</p>
              </div>
            );
          })}

          <div className="flag-done" data-band="0.385,0.405,0.445,0.47">
            <h4>{t.doneTitle}</h4>
            <p>{t.doneBody}</p>
          </div>

          <p className="flag-enter" data-band="0.475,0.5,0.56,0.6">
            {t.enter}
          </p>

          <div className="flag-dim" data-band="0.81,0.86,2,3" aria-hidden="true" />
          <div className="flag-inside" data-band="0.83,0.88,2,3">
            <div className="flag-copy">
              <h4>{t.insideTitle}</h4>
              <p className="flag-sub">{t.insideBody}</p>
              <ul className="flag-tabs" aria-label={t.featuresLabel}>
                {t.features.map((entry, index) => (
                  <li key={entry.name} className={index === picked ? "is-on" : undefined}>
                    <button type="button" aria-pressed={index === picked} onClick={() => setPicked(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setPicked(index)}>
                      <Icon name={previews[index]!.icon} />
                      <b>{entry.name}</b>
                    </button>
                    <p>{entry.body}</p>
                  </li>
                ))}
              </ul>
              <div className="cta-row">
                <a className="btn btn-primary" href={liveUrl("")} target="_blank" rel="noopener">
                  {t.open}
                  <Icon name="arrow-up" />
                </a>
                <a className="btn" href={to("/?service=websites#contact")}>
                  {t.want}
                </a>
              </div>
            </div>
            <a className="flag-screen" href={liveUrl(previews[picked]!.path)} target="_blank" rel="noopener" aria-label={`${feature.name}: ${t.tryIt}`}>
              <span className="shot-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <b>{item.live.replace("https://", "")}</b>
              </span>
              <span className="flag-shots">
                {previews.map((preview, index) => (
                  <Image key={preview.path} src={preview.shot[lang]} alt={index === picked ? t.features[index]!.alt : ""} sizes="(min-width: 900px) 56vw, 100vw" className={index === picked ? "is-on" : undefined} />
                ))}
              </span>
              <span className="flag-try" aria-hidden="true">
                {t.tryIt}
                <Icon name="arrow-up" />
              </span>
            </a>
          </div>

          <ol className="flag-steps" aria-label={t.stagesLabel}>
            {t.stages.map((name, index) => (
              <li key={name} data-step={index}>
                <button type="button" onClick={() => jump(index)}>
                  <small>0{index + 1}</small> <span>{name}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
