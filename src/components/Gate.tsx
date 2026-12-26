"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { ARCH_BOX, ARCH_INNER, ARCH_OPENING, ARCH_OUTER, ARCH_PASSAGE, ARCH_PASSAGE_TALL, KEY_TRANSFORM, LEG_DEPTH, LEG_DEPTH_TALL, archLegs, archStones } from "@/lib/arch";
import type { GateDemo, GateGroup } from "@/lib/gateDemos";
import { GOLD_STOPS, KEYSTONE_A_PATH, KEYSTONE_PATH } from "@/lib/keystone";
import { Icon } from "./Icon";
import { useLang, useLocalize } from "./LangProvider";
import "./gate.css";

const TEXT = {
  en: {
    h1: "Try first.",
    h1em: "Trust later.",
    lead: "Websites, AI chatbots and dashboards for small businesses. Every stone in this arch is a working demo: pick the one closest to your business.",
    leadShort: "Websites, AI chatbots and dashboards for small businesses. Every stone above is a working demo.",
    enter: "Try the demos",
    quote: "Get a quote",
    see: "See it",
    openFull: "Open the demo",
    study: "Read the case study",
    arch: "Live demos, one on each stone",
    stone: (label: string, title: string) => `${label}: ${title}. Shows the demo further down this page`,
    tap: "Tap a stone",
    cue: "Scroll to walk through",
    roomLabel: "Live demos",
    roomTitle: "Which one looks most like your business?",
    roomSub: (count: number) => `${count} demos you can open right now. The businesses are invented, the products are real.`,
    groups: "Kind of demo",
    demos: "Demos",
    previous: "Previous demo",
    next: "Next demo",
    newTab: "opens in a new tab",
  },
  id: {
    h1: "Coba dulu.",
    h1em: "Baru percaya.",
    lead: "Website, chatbot AI, dan dashboard untuk bisnis kecil. Tiap batu di lengkungan ini satu demo yang benar-benar jalan: pilih yang paling mirip bisnis Anda.",
    leadShort: "Website, chatbot AI, dan dashboard untuk bisnis kecil. Tiap batu di atas adalah demo yang benar-benar jalan.",
    enter: "Coba demonya",
    quote: "Tanya harga",
    see: "Lihat demo",
    openFull: "Buka demonya",
    study: "Baca studi kasusnya",
    arch: "Demo live, satu di tiap batu",
    stone: (label: string, title: string) => `${label}: ${title}. Menampilkan demonya di bawah halaman ini`,
    tap: "Ketuk batunya",
    cue: "Scroll untuk masuk",
    roomLabel: "Demo live",
    roomTitle: "Mana yang paling mirip bisnis Anda?",
    roomSub: (count: number) => `${count} demo yang bisa dibuka sekarang juga. Bisnisnya rekaan, produknya nyata.`,
    groups: "Jenis demo",
    demos: "Demo",
    previous: "Demo sebelumnya",
    next: "Demo berikutnya",
    newTab: "terbuka di tab baru",
  },
};

/** Four stones on each side of the keystone. */
const STONES = archStones(4);
const LEGS = archLegs();
const LEGS_TALL = archLegs(7, LEG_DEPTH_TALL);
const SHOT_ASPECT = 16 / 10;
/** The middle of each stone in the units of the drawing, and from there the way to its neighbours along the arch. */
const SPOTS = STONES.map((shape) => ({ x: shape.at.x * ARCH_BOX.width + ARCH_BOX.x, y: shape.at.y * ARCH_BOX.height + ARCH_BOX.y }));
const WAYS = SPOTS.map((spot, index) => {
  const after = SPOTS[index + 1];
  const before = SPOTS[index - 1];
  // The feet have one neighbour only: there the pictures come up from, and go down into, the ground.
  const from = after ? { x: after.x - spot.x, y: after.y - spot.y } : { x: spot.x - before!.x, y: spot.y - before!.y };
  const to = before ? { x: before.x - spot.x, y: before.y - spot.y } : { x: spot.x - after!.x, y: spot.y - after!.y };
  return { from, to };
});

/** The scroll scene runs where there is room for it and motion is welcome; the same rule is in gate.css. */
const LIVE_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
/** On a narrow or a very low screen the arch stands above the headline instead of around it; the same numbers are in gate.css. */
const NARROW_QUERY = "(max-width: 1023px), (max-height: 559px)";
/** The stones carry every demo round the arch, against the clock: one place further each time. The move itself is timed in gate.css. */
const TURN_MS = 3000;
/** After the visitor has chosen a stone, the arch keeps still for a while. */
const REST_MS = 7000;
/** How long the walk through the arch takes when a click starts it. */
const WALK_MS = 1700;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const span = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);
const glide = (value: number) => (value < 0.5 ? 2 * value * value : 1 - (2 - 2 * value) ** 2 / 2);

/** Where a screenshot goes so that it covers a box, with its interesting part (`focus`) kept inside. */
function cover(box: { x: number; y: number; width: number; height: number }, focus: number, top = false) {
  if (box.width / box.height < SHOT_ASPECT) {
    const width = box.height * SHOT_ASPECT;
    return { x: box.x - (width - box.width) * focus, y: box.y, width, height: box.height };
  }
  const height = box.width / SHOT_ASPECT;
  return { x: box.x, y: top ? box.y : box.y - (height - box.height) / 2, width: box.width, height };
}

const PASSAGE_BOX = { x: -ARCH_INNER, y: -ARCH_INNER, width: ARCH_INNER * 2, height: ARCH_INNER + LEG_DEPTH + 18 };
const TALL_BOX = { x: -ARCH_INNER, y: -ARCH_INNER, width: ARCH_INNER * 2, height: ARCH_INNER + LEG_DEPTH_TALL + 18 };
/**
 * On a phone one screenshot serves the opening at rest and the tall passage of the walk. It is laid
 * out to cover the passage and drawn smaller while only the half circle shows, where it fits whole;
 * gate.css grows it back as the legs come down. This is that smaller scale.
 */
const TALL_REST = TALL_BOX.width / (TALL_BOX.height * SHOT_ASPECT);

/**
 * What keeps the legs and the passage of a phone out of sight until the walk begins: a sheet in the
 * colour of the page with a soft upper edge, which gate.css lowers from the springline to the ground.
 */
const CURTAIN = { x: -ARCH_OUTER - 4, y: 0, width: ARCH_OUTER * 2 + 8, height: LEG_DEPTH_TALL + 40, edge: 420 };

/** The screenshot in the tall passage, and the x it is scaled around so that at rest it fills the half circle. */
function tallShot(focus: number) {
  const box = cover(TALL_BOX, focus);
  return { box, pan: (TALL_BOX.x - box.x * TALL_REST) / (1 - TALL_REST) };
}

/**
 * The opener of the home page. An arch whose keystone is the brand mark and whose stones each carry
 * one live demo; scrolling walks through it into a room where every demo can be tried.
 * Without JavaScript, with reduced motion or on a very low screen the arch and the room simply
 * follow each other down the page.
 */
export function Gate({ demos, stones, lead, focus, groups }: { demos: GateDemo[]; stones: string[]; lead: string; focus: Record<string, number>; groups: GateGroup[] }) {
  const lang = useLang();
  const to = useLocalize();
  const t = TEXT[lang];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const bySlug = useMemo(() => new Map(demos.map((demo) => [demo.slug, demo])), [demos]);
  const onStones = useMemo(() => stones.map((slug) => bySlug.get(slug)).filter((demo): demo is GateDemo => Boolean(demo)).slice(0, STONES.length), [stones, bySlug]);
  /** Every demo in the order of the room: group by group. */
  const ordered = useMemo(() => groups.flatMap((group) => demos.filter((demo) => demo.group === group.slug)), [groups, demos]);

  const first = bySlug.get(lead) ?? onStones[0] ?? demos[0]!;
  const [stone, setStone] = useState(first.slug);
  const [pick, setPick] = useState(first.slug);
  /** How many places the demos have moved round the arch. */
  const [turn, setTurn] = useState(0);
  const [shown, setShown] = useState(first.slug);
  const [visited, setVisited] = useState<string[]>([first.slug]);
  /** Set by the first scroll: from then on the passage on a phone gets its large picture. */
  const [walked, setWalked] = useState(false);

  const gateRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<"hero" | "room" | "both">("both");
  const walkedRef = useRef(false);
  /** For a while after a choice the arch keeps still. */
  const restRef = useRef(0);
  const enterRef = useRef<((smooth: boolean, done?: () => void) => void) | null>(null);
  const swipeRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const current = bySlug.get(pick) ?? first;
  const onStone = bySlug.get(stone) ?? first;

  const choose = useCallback(
    (slug: string, from: "arch" | "room") => {
      if (from === "arch") restRef.current = performance.now() + REST_MS;
      setPick(slug);
      setVisited((list) => (list.includes(slug) ? list : [...list, slug]));
      if (from === "arch" || stones.includes(slug)) setStone(slug);
    },
    [stones],
  );

  /** Every demo in the order it comes round the arch: first the eight that stand on it when the page opens. */
  const belt = useMemo(() => [...onStones, ...ordered.filter((demo) => !onStones.includes(demo))], [onStones, ordered]);
  const onSlot = (index: number, shift = 0) => belt[(index + turn + shift + belt.length * 2) % belt.length]!;

  // The demos travel round the arch against the clock, so every project gets its turn on a stone.
  // What stands behind the arch does not change with them: only the visitor chooses that.
  useEffect(() => {
    if (belt.length <= STONES.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let settle = 0;
    const timer = window.setInterval(() => {
      if (document.hidden || phaseRef.current === "room" || window.scrollY > 48) return;
      // A stone under the cursor or with the focus holds everything in place.
      if (performance.now() < restRef.current || archRef.current?.querySelector(".stone:hover, .stone:focus")) return;
      setTurn((value) => value + 1);
      // The gold frame of the chosen demo follows its picture, so it waits until the picture is on its way.
      if (archRef.current) archRef.current.dataset.turning = "true";
      window.clearTimeout(settle);
      settle = window.setTimeout(() => archRef.current?.removeAttribute("data-turning"), 1400);
    }, TURN_MS);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(settle);
    };
  }, [belt.length]);

  // The scroll scene: how far the visitor has walked through the arch, written to CSS variables.
  useEffect(() => {
    const gate = gateRef.current;
    const hero = heroRef.current;
    const room = roomRef.current;
    const arch = archRef.current;
    if (!gate || !hero || !room || !arch) return;
    const live = window.matchMedia(LIVE_QUERY);
    const narrow = window.matchMedia(NARROW_QUERY);
    let frame = 0;
    let endScale = 0;
    let lift = 0;
    // Read once per layout, so that a frame of the walk never has to ask the browser for styles.
    let header = 0;
    let track = 1;
    let gateTop = 0;
    // Each number is written on the few elements that use it, so a frame restyles those and not the whole section.
    const svg = arch.querySelector<SVGElement>(".arch-svg");
    const copy = hero.querySelector<HTMLElement>(".gate-copy");
    const fading = [copy, hero.querySelector<HTMLElement>(".gate-cue"), arch.querySelector<HTMLElement>(".arch-door"), arch.querySelector<HTMLElement>(".arch-tags")];
    const written = new Map<string, string>();
    const put = (element: HTMLElement | SVGElement | null | undefined, name: string, value: string, slot = 0) => {
      const key = `${name}${slot}`;
      if (!element || written.get(key) === value) return;
      written.set(key, value);
      element.style.setProperty(name, value);
    };
    const clear = () => {
      if (!written.size) return;
      written.clear();
      for (const element of [arch, svg, room, ...fading]) for (const name of ["--gz", "--gy", "--gl", "--ga", "--gc", "--gcy", "--gv", "--gr", "--gry"]) element?.style.removeProperty(name);
    };

    const setPhase = (phase: "hero" | "room" | "both") => {
      if (phaseRef.current === phase) return;
      phaseRef.current = phase;
      hero.inert = phase === "room";
      room.inert = phase === "hero";
      gate.dataset.phase = phase;
    };

    /** How much the arch must grow before its ring has left the screen on every side. */
    const measure = () => {
      const stage = hero.getBoundingClientRect();
      const width = arch.offsetWidth;
      const inner = (width * ARCH_INNER) / ARCH_BOX.width;
      const style = getComputedStyle(arch);
      const [originX = 0, originY = 0] = style.transformOrigin.split(" ").map((part) => parseFloat(part));
      const top = arch.offsetTop;
      const centre = { x: stage.width / 2, y: top + (width * -ARCH_BOX.y) / ARCH_BOX.width };
      const origin = { x: arch.offsetLeft + originX, y: top + originY };
      const upright = narrow.matches;
      const depth = (width * (upright ? LEG_DEPTH_TALL : LEG_DEPTH)) / ARCH_BOX.width;
      header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 0;
      track = parseFloat(getComputedStyle(gate, "::after").height) || 1;
      gateTop = window.scrollY + gate.getBoundingClientRect().top;
      // On a phone the arch rests at the top of the screen and comes down to the middle for the walk.
      lift = upright ? Math.min(stage.height, window.innerHeight - header) * 0.42 - origin.y : 0;
      let need = (stage.width / 2 / inner) * 1.06;
      for (const corner of [
        { x: 0, y: 0 },
        { x: stage.width, y: 0 },
        { x: 0, y: stage.height },
        { x: stage.width, y: stage.height },
      ]) {
        const dx = corner.x - origin.x;
        const dy = corner.y - lift - origin.y;
        const far = Math.hypot(dx, dy);
        let hit = far;
        for (let step = 4; step < far; step += 4) {
          const x = origin.x + (dx / far) * step;
          const y = origin.y + (dy / far) * step;
          const inside = y <= centre.y ? Math.hypot(x - centre.x, y - centre.y) < inner * 0.94 : Math.abs(x - centre.x) < inner && y - centre.y < depth;
          if (!inside) {
            hit = step;
            break;
          }
        }
        need = Math.max(need, (far / hit) * 1.05);
      }
      endScale = Math.min(need, 9);
    };

    const apply = () => {
      frame = 0;
      document.documentElement.classList.toggle("gate-top", window.scrollY < 24);
      if (!walkedRef.current && window.scrollY > 2) {
        walkedRef.current = true;
        setWalked(true);
      }
      if (!live.matches) {
        clear();
        setPhase("both");
        return;
      }
      if (!endScale) measure();
      const p = clamp01((header + window.scrollY - gateTop) / track);
      // On a phone the legs come down first, so the walk itself starts and ends a little later.
      const upright = narrow.matches;
      const walk = upright ? span(p, 0.05, 0.82) : span(p, 0.02, 0.84);
      const zoom = 1 / (1 - (1 - 1 / endScale) * walk);
      const roomIn = ease(upright ? span(p, 0.72, 0.98) : span(p, 0.6, 0.92));
      put(arch, "--gz", zoom.toFixed(4));
      put(arch, "--gy", `${(lift * ease(span(p, 0.02, 0.42))).toFixed(1)}px`);
      put(arch, "--ga", (1 - ease(upright ? span(p, 0.58, 0.82) : span(p, 0.44, 0.7))).toFixed(3));
      put(svg, "--gl", ease(span(p, 0.08, 0.32)).toFixed(3));
      put(svg, "--gv", ease(upright ? span(p, 0.26, 0.6) : span(p, 0.03, 0.5)).toFixed(3));
      const fade = (1 - ease(span(p, 0, upright ? 0.13 : 0.24))).toFixed(3);
      fading.forEach((element, index) => put(element, "--gc", fade, index));
      put(copy, "--gcy", `${(-56 * span(p, 0, 0.3)).toFixed(1)}px`);
      put(room, "--gr", roomIn.toFixed(3));
      put(room, "--gry", `${((1 - roomIn) * 64).toFixed(1)}px`);
      setPhase(p < (upright ? 0.62 : 0.5) ? "hero" : "room");
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const remeasure = () => {
      endScale = 0;
      request();
    };

    let walking = 0;
    const stop = () => {
      if (walking) cancelAnimationFrame(walking);
      walking = 0;
    };
    /** Goes to the point where the walk through the arch is over and the room stands still. */
    const enter = (smooth: boolean, done?: () => void) => {
      stop();
      if (!live.matches) {
        room.scrollIntoView({ behavior: "auto", block: "start" });
        done?.();
        return;
      }
      if (!endScale) measure();
      const from = window.scrollY;
      const top = gateTop - header + track + 1;
      if (!smooth || Math.abs(top - from) < 4) {
        window.scrollTo({ top, behavior: "instant" });
        done?.();
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const k = clamp01((now - start) / WALK_MS);
        window.scrollTo({ top: from + (top - from) * glide(k), behavior: "instant" });
        if (k < 1) {
          walking = requestAnimationFrame(step);
          return;
        }
        walking = 0;
        done?.();
      };
      walking = requestAnimationFrame(step);
    };
    enterRef.current = enter;
    // A link to #demos means the room; in the scroll scene that is the end of the walk, not the top of the stage.
    const onClick = (event: MouseEvent) => {
      if (!live.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.hash !== "#demos" || url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      event.preventDefault();
      enter(true);
      if (window.location.hash !== "#demos") window.history.pushState(window.history.state, "", "#demos");
    };

    apply();
    if (live.matches && window.location.hash === "#demos") enter(false);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("click", onClick, true);
    // The visitor's own scrolling always wins over the walk.
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    live.addEventListener("change", remeasure);
    narrow.addEventListener("change", remeasure);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      stop();
      enterRef.current = null;
      live.removeEventListener("change", remeasure);
      narrow.removeEventListener("change", remeasure);
      hero.inert = false;
      room.inert = false;
      clear();
      document.documentElement.classList.remove("gate-top");
    };
  }, []);

  /* ---------- the arch ---------- */

  /** A stone does not leave the site: it walks the visitor through the arch to its demo in the room. */
  const onStoneClick = (event: ReactMouseEvent, slug: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(slug, "arch");
    const keyboard = event.detail === 0;
    enterRef.current?.(true, () => {
      if (keyboard) roomRef.current?.querySelector<HTMLElement>(".room-shot")?.focus({ preventScroll: true });
    });
    if (window.location.hash !== "#demos") window.history.pushState(window.history.state, "", "#demos");
  };

  /* ---------- the room ---------- */

  const step = (by: number) => {
    const index = ordered.findIndex((demo) => demo.slug === current.slug);
    const next = ordered[(index + by + ordered.length) % ordered.length];
    if (next) choose(next.slug, "room");
    return next;
  };
  const onChipKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const list = ordered.filter((demo) => demo.group === current.group);
    const index = list.findIndex((demo) => demo.slug === current.slug);
    const next = list[(index + (event.key === "ArrowRight" ? 1 : -1) + list.length) % list.length];
    if (!next) return;
    choose(next.slug, "room");
    event.currentTarget.querySelector<HTMLElement>(`[data-slug="${next.slug}"]`)?.focus();
  };
  const onSwipeStart = (event: ReactPointerEvent) => {
    swipeRef.current = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY, moved: false };
  };
  const onSwipeEnd = (event: ReactPointerEvent) => {
    const start = swipeRef.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      start.moved = true;
      step(dx < 0 ? 1 : -1);
    }
  };
  const onShotClick = (event: ReactMouseEvent) => {
    if (swipeRef.current?.moved) event.preventDefault();
    swipeRef.current = null;
  };

  const tall = tallShot(focus[onStone.slug] ?? 0.5);
  /** The demos that have stood behind the arch; their pictures stay, so going back to one is instant. */
  const seen = visited.map((slug) => bySlug.get(slug)).filter((demo): demo is GateDemo => Boolean(demo && (demo.slug === stone || stones.includes(demo.slug) || demo.slug === first.slug)));
  const position = ordered.findIndex((demo) => demo.slug === current.slug) + 1;
  const inGroup = ordered.filter((demo) => demo.group === current.group);
  const [gold1, gold2, gold3] = GOLD_STOPS;

  return (
    <section className="gate" ref={gateRef} aria-labelledby="gate-title">
      <div className="gate-stage">
        <div className="gate-hero" ref={heroRef}>
          <div className="gate-arch" ref={archRef}>
            <svg
              className="arch-svg"
              viewBox={`${ARCH_BOX.x} ${ARCH_BOX.y} ${ARCH_BOX.width} ${ARCH_BOX.height}`}
              role="group"
              aria-label={t.arch}
              style={{ "--p0": TALL_REST.toFixed(4), "--py": TALL_BOX.y } as React.CSSProperties}
            >
              <defs>
                <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={gold1} />
                  <stop offset="0.5" stopColor={gold2} />
                  <stop offset="1" stopColor={gold3} />
                </linearGradient>
                <radialGradient id={`${uid}-veil`} gradientUnits="userSpaceOnUse" cx="0" cy="-250" r="760">
                  <stop offset="0" stopColor="#070a12" stopOpacity="0.94" />
                  <stop offset="0.58" stopColor="#070a12" stopOpacity="0.86" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="0.34" />
                </radialGradient>
                <linearGradient id={`${uid}-floor`} gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="260">
                  <stop offset="0" stopColor="#070a12" stopOpacity="0" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                </linearGradient>
                <clipPath id={`${uid}-passage`}>
                  <path d={ARCH_PASSAGE} />
                </clipPath>
                <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0.6" stopColor="#070a12" stopOpacity="0" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                </linearGradient>
                <clipPath id={`${uid}-opening`}>
                  <path d={ARCH_OPENING} />
                </clipPath>
                <linearGradient id={`${uid}-curtain`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={CURTAIN.edge}>
                  <stop offset="0" stopColor="#070a12" stopOpacity="0" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                </linearGradient>
                <clipPath id={`${uid}-lower`}>
                  <rect x={TALL_BOX.x} y={0} width={TALL_BOX.width} height={LEG_DEPTH_TALL + 18} />
                </clipPath>
                <clipPath id={`${uid}-below`}>
                  <rect x={CURTAIN.x} y={CURTAIN.y} width={CURTAIN.width} height={CURTAIN.height} />
                </clipPath>
                {STONES.map((shape, index) => (
                  <clipPath key={index} id={`${uid}-s${index}`}>
                    <path d={shape.d} />
                  </clipPath>
                ))}
              </defs>

              {/* What lies behind the arch: the chosen demo, dimmed where the headline stands. */}
              <g className="arch-view arch-view-wide" clipPath={`url(#${uid}-passage)`} aria-hidden="true">
                {seen.map((demo) => (
                  // Only the demos that were chosen are fetched at this size.
                  <image key={demo.slug} href={demo.wide} {...cover(PASSAGE_BOX, focus[demo.slug] ?? 0.5)} preserveAspectRatio="none" data-on={demo.slug === stone} />
                ))}
                <rect className="arch-veil" x={PASSAGE_BOX.x} y={PASSAGE_BOX.y} width={PASSAGE_BOX.width} height={PASSAGE_BOX.height} fill={`url(#${uid}-veil)`} />
                <rect className="arch-veil" x={PASSAGE_BOX.x} y={-300} width={PASSAGE_BOX.width} height={LEG_DEPTH + 320} fill={`url(#${uid}-floor)`} />
              </g>
              {/* On a phone: the chosen demo in the opening, and in the passage below it once the legs come down. */}
              <g className="arch-view arch-view-narrow" clipPath={`url(#${uid}-opening)`} aria-hidden="true">
                {seen.map((demo) => {
                  const shot = tallShot(focus[demo.slug] ?? 0.5);
                  return <image key={demo.slug} className="arch-pan" href={demo.thumb} {...shot.box} preserveAspectRatio="none" data-on={demo.slug === stone} style={{ "--px": shot.pan } as React.CSSProperties} />;
                })}
                {walked ? <image key={`${onStone.slug}-wide`} className="arch-pan" href={onStone.wide} {...tall.box} preserveAspectRatio="none" data-on="true" style={{ "--px": tall.pan } as React.CSSProperties} /> : null}
              </g>
              <g className="arch-view arch-view-lower" clipPath={`url(#${uid}-lower)`} aria-hidden="true">
                <image key={onStone.slug} className="arch-pan" href={onStone.thumb} {...tall.box} preserveAspectRatio="none" data-on="true" style={{ "--px": tall.pan } as React.CSSProperties} />
                {walked ? <image key={`${onStone.slug}-wide`} className="arch-pan" href={onStone.wide} {...tall.box} preserveAspectRatio="none" data-on="true" style={{ "--px": tall.pan } as React.CSSProperties} /> : null}
                <rect className="arch-pan arch-ground" {...tall.box} fill={`url(#${uid}-ground)`} style={{ "--px": tall.pan } as React.CSSProperties} />
              </g>
              <path className="arch-rim" d={ARCH_PASSAGE} aria-hidden="true" />
              <path className="arch-rim arch-rim-tall" d={ARCH_PASSAGE_TALL} aria-hidden="true" />

              <g className="arch-legs" aria-hidden="true">
                {LEGS.map((leg, index) => (
                  <rect key={index} {...leg} style={{ fillOpacity: 1 - (index % 3) * 0.3, strokeOpacity: 1 - (index % 3) * 0.3 }} />
                ))}
              </g>
              <g className="arch-legs arch-legs-tall" aria-hidden="true">
                {LEGS_TALL.map((leg, index) => (
                  <rect key={index} {...leg} style={{ fillOpacity: 1 - (index % 3) * 0.24, strokeOpacity: 1 - (index % 3) * 0.24 }} />
                ))}
              </g>
              <g className="arch-curtain" clipPath={`url(#${uid}-below)`} aria-hidden="true">
                <rect x={CURTAIN.x} y={CURTAIN.y} width={CURTAIN.width} height={CURTAIN.height + CURTAIN.edge} fill={`url(#${uid}-curtain)`} style={{ "--drop": CURTAIN.height } as React.CSSProperties} />
              </g>

              {STONES.map((shape, index) => {
                const demo = onSlot(index);
                const order = shape.side === "left" ? index : STONES.length - 1 - index;
                const way = WAYS[index]!;
                // The picture that left for the next stone, the one that stands here, and the one that arrives next.
                const pictures = [...(turn > 0 ? [{ demo: onSlot(index, -1), at: "gone" }] : []), { demo, at: "here" }, { demo: onSlot(index, 1), at: "next" }];
                return (
                  <a
                    key={index}
                    className="stone"
                    href="#demos"
                    data-slug={demo.slug}
                    aria-label={t.stone(demo.label, demo.title)}
                    data-on={demo.slug === stone}
                    style={{ "--ox": shape.out.x, "--oy": shape.out.y, "--order": order, "--wait": STONES.length - 1 - index, "--fx": way.from.x, "--fy": way.from.y, "--tx": way.to.x, "--ty": way.to.y } as React.CSSProperties}
                    onPointerEnter={(event) => {
                      // During the walk the stones pass under a resting cursor; that is not a choice.
                      if (event.pointerType === "mouse" && window.scrollY < 48) choose(demo.slug, "arch");
                    }}
                    onFocus={() => choose(demo.slug, "arch")}
                    onClick={(event) => onStoneClick(event, demo.slug)}
                  >
                    <g className="stone-in">
                      <g className="stone-body">
                        <g clipPath={`url(#${uid}-s${index})`}>
                          {pictures.map((picture) => (
                            <image key={picture.demo.slug} className="stone-pic" data-at={picture.at} href={picture.demo.thumb} {...cover(shape.box, focus[picture.demo.slug] ?? 0.5)} preserveAspectRatio="none" />
                          ))}
                        </g>
                        <path className="stone-dim" d={shape.d} />
                        <path className="stone-edge" d={shape.d} />
                      </g>
                    </g>
                  </a>
                );
              })}

              <g className="keystone" aria-hidden="true">
                <g transform={KEY_TRANSFORM}>
                  <path className="keystone-glow" d={KEYSTONE_PATH} />
                  <path fill={`url(#${uid}-gold)`} d={KEYSTONE_PATH} />
                  <path fill="#070a12" d={KEYSTONE_A_PATH} />
                </g>
              </g>
            </svg>

            <div className="arch-tags" aria-hidden="true">
              {STONES.map((shape, index) => {
                const demo = onSlot(index);
                return (
                  <span key={index} className="arch-tag" data-on={demo.slug === stone} style={{ left: `${shape.at.x * 100}%`, top: `${shape.at.y * 100}%`, "--wait": STONES.length - 1 - index } as React.CSSProperties}>
                    <b key={demo.slug}>{demo.label}</b>
                  </span>
                );
              })}
            </div>

            {/* On a phone the opening is a window onto the chosen demo, and the way into it. */}
            <a className="arch-door" href="#demos" data-slug={onStone.slug} aria-label={t.stone(onStone.label, onStone.title)} onClick={() => choose(onStone.slug, "arch")}>
              <span className="arch-door-tag">
                <b>{onStone.label}</b>
                <Icon name="arrow-down" />
              </span>
            </a>
          </div>

          <div className="gate-copy">
            <p className="gate-tap">{t.tap}</p>
            <h1 id="gate-title">
              {t.h1} <em>{t.h1em}</em>
            </h1>
            <p className="gate-lead">
              <span className="gate-lead-wide">{t.lead}</span>
              <span className="gate-lead-narrow">{t.leadShort}</span>
            </p>
            <div className="gate-cta">
              <a className="btn btn-primary" href="#demos">
                {t.enter}
                <Icon name="arrow-down" className="ic-drop" />
              </a>
              <Link className="btn" href={to("/#contact")}>
                {t.quote}
              </Link>
            </div>
            <a className="gate-now" href="#demos" data-slug={onStone.slug} aria-label={t.stone(onStone.label, onStone.title)} onClick={() => choose(onStone.slug, "arch")}>
              <i aria-hidden="true" />
              <b>{onStone.label}</b>
              <span className="gate-now-title">{onStone.title}</span>
              <span className="gate-now-open">
                {t.see}
                <Icon name="arrow-down" />
              </span>
            </a>
          </div>

          <p className="gate-cue" aria-hidden="true">
            <i />
            {t.cue}
          </p>
        </div>

        <div className="room" id="demos" ref={roomRef}>
          <div className="wrap room-in">
            <header className="room-head">
              <p className="label">
                <span>01</span>
                {t.roomLabel}
              </p>
              <h2>{t.roomTitle}</h2>
              <p className="sub">{t.roomSub(demos.length)}</p>
            </header>

            <div className="room-pick">
              <div className="room-tabs" role="group" aria-label={t.groups}>
                {groups.map((group) => {
                  const members = ordered.filter((demo) => demo.group === group.slug);
                  return (
                    <button key={group.slug} type="button" className="room-tab" aria-pressed={group.slug === current.group} onClick={() => members[0] && group.slug !== current.group && choose(members[0].slug, "room")}>
                      {group.label}
                      <small>{members.length}</small>
                    </button>
                  );
                })}
              </div>
              <div className="room-chips" role="group" aria-label={t.demos} onKeyDown={onChipKey}>
                {inGroup.map((demo) => (
                  <button key={demo.slug} type="button" className="chip" data-slug={demo.slug} aria-pressed={demo.slug === current.slug} onClick={() => choose(demo.slug, "room")}>
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="room-view">
              <a className="shot room-shot" href={current.live} target="_blank" rel="noopener" aria-label={`${current.title}. ${t.openFull}, ${t.newTab}`} onPointerDown={onSwipeStart} onPointerUp={onSwipeEnd} onPointerCancel={() => (swipeRef.current = null)} onClick={onShotClick}>
                <span className="shot-bar" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <b>{current.address}</b>
                </span>
                <span className="room-frame">
                  {visited.map((slug) => {
                    const demo = bySlug.get(slug);
                    if (!demo) return null;
                    const wanted = slug === current.slug;
                    return (
                      <img
                        key={slug}
                        src={demo.shot.src}
                        srcSet={demo.shot.srcSet}
                        sizes="(min-width: 960px) 680px, 100vw"
                        alt={wanted ? demo.alt : ""}
                        width={1440}
                        height={900}
                        decoding="async"
                        draggable={false}
                        data-on={slug === shown}
                        ref={(node) => {
                          if (node && wanted && node.complete && node.naturalWidth && shown !== slug) setShown(slug);
                        }}
                        onLoad={() => {
                          if (wanted) setShown(slug);
                        }}
                      />
                    );
                  })}
                  <span className="room-open" aria-hidden="true">
                    {t.openFull}
                    <Icon name="arrow-up" />
                  </span>
                </span>
              </a>
              <div className="room-step">
                <button type="button" aria-label={t.previous} onClick={() => step(-1)}>
                  <Icon name="arrow" className="ic-back" />
                </button>
                <span aria-hidden="true">
                  <b>{String(position).padStart(2, "0")}</b> / {ordered.length}
                </span>
                <button type="button" aria-label={t.next} onClick={() => step(1)}>
                  <Icon name="arrow" />
                </button>
              </div>
            </div>

            <div className="room-meta" aria-live="polite">
              <p className="kicker">{current.kind}</p>
              <h3>{current.title}</h3>
              <p className="room-hook">{current.hook}</p>
              <div className="cta-row">
                <a className="btn btn-primary" href={current.live} target="_blank" rel="noopener">
                  {t.openFull}
                  <Icon name="arrow-up" />
                </a>
                <Link className="btn" href={to(`/work#work-${current.slug}`)}>
                  {t.study}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
