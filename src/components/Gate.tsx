"use client";

import { PROJECT_COUNT } from "@/content/count";
import { Link } from "./Link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { ARCH_BOX, TALL, WIDE, archLegs, archOpening, archPassage, keyTransform } from "@/lib/arch";
import type { ArchPainter, WheelClock } from "@/lib/archPaint";
import { CURTAIN, PASSAGE_BOX, TALL_BOX, TALL_REST, cover, follow, tallShot, walkAt } from "@/lib/archView";
import type { GateDemo, GateGroup } from "@/lib/gateDemos";
import { GOLD_STOPS, KEYSTONE_A_PATH, KEYSTONE_PATH } from "@/lib/keystone";
import { ArchWheel, STONE_SIZES } from "./ArchWheel";
import { Icon } from "./Icon";
import { useLang, useLocalize } from "./LangProvider";
import "./gate.css";

const TEXT = {
  en: {
    h1: "Sovereign. Professional.",
    h1em: "Precise.",
    lead: "Websites, AI chatbots, data analytics & dashboards and workflow optimization for every type of business, built as one ecosystem and handed over in your name. Every stone in this arch is a working demo: pick the one closest to yours.",
    leadShort: "Websites, AI chatbots, data and automation, built as one ecosystem in your name. Every stone above is a working demo.",
    enter: "Try the demos",
    quote: "See prices",
    see: "See it",
    openFull: "Open the demo",
    study: "Read the case study",
    arch: "Live demos, one on each stone. The arrow keys turn the wheel",
    stone: (label: string, title: string) => `${label}: ${title}. Shows the demo further down this page`,
    tap: "Spin or tap a stone",
    hint: ["Drag to spin", "click to view"],
    cue: "Scroll to walk through",
    roomLabel: "Live demos",
    roomTitle: "Which one looks most like your business?",
    roomSub: `${PROJECT_COUNT} projects you can open right now. The businesses are invented, the products are real.`,
    groups: "Kind of demo",
    demos: "Demos",
    previous: "Previous demo",
    next: "Next demo",
    newTab: "opens in a new tab",
  },
  id: {
    h1: "Sovereign. Professional.",
    h1em: "Precise.",
    lead: "Website, chatbot AI, data analytics & dashboard, dan workflow optimization untuk semua jenis bisnis, dirancang sebagai satu ekosistem dan diserahkan atas nama Anda. Tiap batu di lengkungan ini satu demo yang benar-benar jalan: pilih yang paling dekat dengan bisnis Anda.",
    leadShort: "Website, chatbot AI, data, dan otomasi, dirancang sebagai satu ekosistem atas nama Anda. Tiap batu di atas bisa langsung Anda coba.",
    enter: "Coba demonya",
    quote: "Lihat harga",
    see: "Lihat demo",
    openFull: "Buka demonya",
    study: "Baca studi kasusnya",
    arch: "Demo live, satu di tiap batu. Tombol panah memutar rodanya",
    stone: (label: string, title: string) => `${label}: ${title}. Menampilkan demonya di bawah halaman ini`,
    tap: "Putar atau ketuk batunya",
    hint: ["Seret untuk memutar", "klik untuk melihat"],
    cue: "Scroll untuk masuk",
    roomLabel: "Demo live",
    roomTitle: "Mana yang paling mirip bisnis Anda?",
    roomSub: `${PROJECT_COUNT} proyek yang bisa dibuka sekarang juga. Bisnisnya rekaan, produknya nyata.`,
    groups: "Jenis demo",
    demos: "Demo",
    previous: "Demo sebelumnya",
    next: "Demo berikutnya",
    newTab: "terbuka di tab baru",
  },
};

const LEGS = archLegs(WIDE, 3);
const LEGS_TALL = archLegs(TALL, 7);

/** The scroll scene runs where there is room for it and motion is welcome; the same rule is in gate.css. */
const LIVE_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
/** On a narrow or a very low screen the arch stands above the headline instead of around it; the same numbers are in gate.css. */
const NARROW_QUERY = "(max-width: 1023px), (max-height: 559px)";
/** How long the walk through the arch takes when a click starts it. */
const WALK_MS = 1700;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const glide = (value: number) => (value < 0.5 ? 2 * value * value : 1 - (2 - 2 * value) ** 2 / 2);

const PASSAGE_VIEW = `${PASSAGE_BOX.x} ${PASSAGE_BOX.y} ${PASSAGE_BOX.width} ${PASSAGE_BOX.height}`;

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
  const onStones = useMemo(() => stones.map((slug) => bySlug.get(slug)).filter((demo): demo is GateDemo => Boolean(demo)), [stones, bySlug]);
  /** Every demo in the order of the room: group by group. */
  const ordered = useMemo(() => groups.flatMap((group) => demos.filter((demo) => demo.group === group.slug)), [groups, demos]);

  const first = bySlug.get(lead) ?? onStones[0] ?? demos[0]!;
  const [stone, setStone] = useState(first.slug);
  const [pick, setPick] = useState(first.slug);
  const [shown, setShown] = useState(first.slug);
  const [visited, setVisited] = useState<string[]>([first.slug]);
  /** Set by the first scroll: from then on the passage on a phone gets its large picture. */
  const [walked, setWalked] = useState(false);

  const gateRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<"hero" | "room" | "both">("both");
  const hintRef = useRef<HTMLParagraphElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef<WheelClock | null>(null);
  const painterRef = useRef<ArchPainter | null>(null);
  const walkedRef = useRef(false);
  const enterRef = useRef<((smooth: boolean, done?: () => void) => void) | null>(null);
  const swipeRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const current = bySlug.get(pick) ?? first;
  const onStone = bySlug.get(stone) ?? first;

  const choose = useCallback(
    (slug: string, from: "arch" | "room") => {
      setPick(slug);
      setVisited((list) => (list.includes(slug) ? list : [...list, slug]));
      if (from === "arch" || stones.includes(slug)) setStone(slug);
    },
    [stones],
  );

  /**
   * Every demo in the order it comes round the arch. The chosen ones stand on it when the page opens,
   * half of them on each side; the place between them lies behind the keystone.
   */
  const belt = useMemo(() => {
    const rest = ordered.filter((demo) => !onStones.includes(demo));
    const half = onStones.length / 2;
    return [...onStones.slice(0, half), ...rest.slice(0, 1), ...onStones.slice(half), ...rest.slice(1)];
  }, [onStones, ordered]);

  const stoneRef = useRef(stone);
  useEffect(() => {
    stoneRef.current = stone;
    painterRef.current?.choose(stone);
  }, [stone]);

  // The scroll scene: how far the visitor has walked through the arch. A canvas shows it; until that is ready,
  // or where there is none, the elements themselves do, moved by CSS variables.
  useEffect(() => {
    const gate = gateRef.current;
    const hero = heroRef.current;
    const room = roomRef.current;
    const arch = archRef.current;
    if (!gate || !hero || !room || !arch) return;
    const live = window.matchMedia(LIVE_QUERY);
    const narrow = window.matchMedia(NARROW_QUERY);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let frame = 0;
    let endScale = 0;
    let lift = 0;
    /** Where the scene stands, which is where the page stands a moment later. Below 0: not known yet. */
    let p = -1;
    let last = 0;
    let inView = true;
    // Read once per layout, so that a frame of the walk never has to ask the browser for styles.
    let header = 0;
    let track = 1;
    let gateTop = 0;
    let painter: ArchPainter | null = null;
    let drawn = false;
    /** The stones are laid by the style sheet when the page opens; the canvas takes over when they lie. */
    let laid = false;
    // Each number is written on the few elements that use it, so a frame restyles those and not the whole section.
    const svg = arch.querySelector<SVGElement>(".arch-svg");
    const layers = [...arch.querySelectorAll<SVGElement>(".arch-layer")];
    const copy = hero.querySelector<HTMLElement>(".gate-copy");
    const fading = [copy, hero.querySelector<HTMLElement>(".gate-cue"), arch.querySelector<HTMLElement>(".arch-door")];
    const written = new Map<string, string>();
    const put = (element: HTMLElement | SVGElement | null | undefined, name: string, value: string, slot = 0) => {
      const key = `${name}${slot}`;
      if (!element || written.get(key) === value) return;
      written.set(key, value);
      element.style.setProperty(name, value);
    };
    const clear = () => {
      if (!written.size) return;
      arch.removeAttribute("data-walk");
      arch.removeAttribute("data-gone");
      written.clear();
      for (const element of [arch, svg, room, ...layers, ...fading]) for (const name of ["--gz", "--gy", "--gl", "--ga", "--gc", "--gcy", "--gv", "--gr", "--gry"]) element?.style.removeProperty(name);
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
      const upright = narrow.matches;
      const build = upright ? TALL : WIDE;
      const inner = (width * build.inner) / ARCH_BOX.width;
      const style = getComputedStyle(arch);
      const [originX = 0, originY = 0] = style.transformOrigin.split(" ").map((part) => parseFloat(part));
      const top = arch.offsetTop;
      const centre = { x: stage.width / 2, y: top + (width * -ARCH_BOX.y) / ARCH_BOX.width };
      const origin = { x: arch.offsetLeft + originX, y: top + originY };
      const depth = (width * build.legs) / ARCH_BOX.width;
      header = parseFloat(getComputedStyle(root).getPropertyValue("--header")) || 0;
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
      painter?.layout({ width: hero.clientWidth, height: hero.clientHeight, left: arch.offsetLeft, top, arch: width, origin, lift, sky: { top: -hero.offsetTop, height: hero.parentElement?.clientHeight ?? hero.clientHeight } }, upright);
    };

    const setDrawn = (value: boolean) => {
      if (drawn === value) return;
      drawn = value;
      gate.toggleAttribute("data-drawn", value);
      // The elements are out of sight now, so what was written for them does not have to be kept up.
      if (!value) written.clear();
    };

    const apply = (now: number) => {
      frame = 0;
      const passed = last ? now - last : 0;
      last = now;
      if (!endScale) measure();
      const scroll = window.scrollY;
      const moving = live.matches;
      const target = moving ? clamp01((header + scroll - gateTop) / track) : 0;
      const beyond = Math.max(0, (header + scroll - gateTop - track) / window.innerHeight);
      // Where nobody sees the scene, there is nothing to glide.
      p = p < 0 || !moving || beyond > 1.2 ? target : follow(p, target, passed || 16, beyond);

      const upright = narrow.matches;
      const walk = walkAt(p, upright, endScale);
      if (painter && (laid || p > 0.02) && !still.matches) {
        const painted = painter.paint(now, walk, p > 0);
        // A browser that cannot draw it after all goes on with the elements.
        if (!painted) painter = null;
        setDrawn(painted);
      }
      // The header lies over an even colour until the walk is over, so there is nothing for it to blur.
      root.classList.toggle("gate-under", moving && beyond === 0);

      if (!moving) {
        clear();
        setPhase("both");
      } else {
        // The elements stand where the drawing shows them, for a cursor or a finger. The rest only counts while they are seen.
        // While the scene is under way the canvas is enough: moving unseen elements along costs as much as seen ones.
        if (!drawn || p === target) {
          put(arch, "--gz", walk.zoom.toFixed(4));
          put(arch, "--gy", `${(lift * walk.lowered).toFixed(1)}px`);
        }
        // Once it has faded out it only costs time to draw, so it leaves the page until the visitor comes back.
        if (arch.hasAttribute("data-gone") !== walk.arch <= 0) arch.toggleAttribute("data-gone", walk.arch <= 0);
        if (!drawn) {
          put(arch, "--ga", walk.arch.toFixed(3));
          put(svg, "--gl", walk.legs.toFixed(3));
          put(svg, "--gv", walk.light.toFixed(3));
          if (!upright) layers.forEach((layer, index) => put(layer, "--gv", walk.light.toFixed(3), index + 1));
        }
        fading.forEach((element, index) => put(element, "--gc", walk.words.toFixed(3), index));
        // The names on the stones go first; an attribute is enough, gate.css fades them.
        if (arch.hasAttribute("data-walk") !== p > 0.05) arch.toggleAttribute("data-walk", p > 0.05);
        put(copy, "--gcy", `${(-56 * clamp01(p / 0.3)).toFixed(1)}px`);
        put(room, "--gr", walk.room.toFixed(3));
        put(room, "--gry", `${((1 - walk.room) * 64).toFixed(1)}px`);
        setPhase(p < (upright ? 0.62 : 0.5) ? "hero" : "room");
      }

      // The stones go on turning as long as they can be seen; apart from that a frame is only needed on the way.
      if (p !== target || (painter && inView && walk.arch > 0)) frame = requestAnimationFrame(apply);
      else last = 0;
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onScroll = () => {
      const scroll = window.scrollY;
      root.classList.toggle("gate-top", scroll < 24);
      // The elements fetch the large picture of a phone themselves as long as they are the ones that are seen.
      if (!walkedRef.current && !drawn && scroll > 2) {
        walkedRef.current = true;
        setWalked(true);
      }
      request();
    };
    const remeasure = () => {
      endScale = 0;
      request();
    };

    const watcher = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? true;
      if (inView) request();
    });
    watcher.observe(hero);

    let closed = false;
    const unveil = async () => {
      const clock = clockRef.current;
      if (!sheetRef.current || !clock) return;
      const { ArchPainter: Painter } = await import("@/lib/archPaint");
      if (closed || !sheetRef.current || !ringRef.current) return;
      const made = new Painter({ back: sheetRef.current, ring: ringRef.current }, { belt, focus, chosen: stoneRef.current, clock, sizes: STONE_SIZES, arch });
      painterRef.current = made;
      const laying = arch.getAnimations({ subtree: true }).filter((animation) => "animationName" in animation && !(animation.effect instanceof KeyframeEffect && (animation.effect.pseudoElement || animation.effect.target === fading[2])));
      await Promise.all([made.load(narrow.matches), Promise.race([Promise.allSettled(laying.map((animation) => animation.finished)), new Promise((done) => window.setTimeout(done, 2500))]).then(() => (laid = true))]);
      if (closed) return;
      painter = made;
      made.choose(stoneRef.current);
      remeasure();
    };
    // Without it everything still works, drawn by the elements themselves.
    unveil().catch(() => undefined);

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

    const onStill = () => {
      if (still.matches) setDrawn(false);
      remeasure();
    };

    onScroll();
    if (live.matches && window.location.hash === "#demos") enter(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("click", onClick, true);
    // The visitor's own scrolling always wins over the walk.
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    live.addEventListener("change", remeasure);
    narrow.addEventListener("change", remeasure);
    still.addEventListener("change", onStill);
    return () => {
      closed = true;
      if (frame) cancelAnimationFrame(frame);
      watcher.disconnect();
      painter = null;
      painterRef.current?.dispose();
      painterRef.current = null;
      setDrawn(false);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      stop();
      enterRef.current = null;
      live.removeEventListener("change", remeasure);
      narrow.removeEventListener("change", remeasure);
      still.removeEventListener("change", onStill);
      hero.inert = false;
      room.inert = false;
      clear();
      root.classList.remove("gate-top", "gate-under");
    };
  }, [belt, focus]);

  /* ---------- the arch ---------- */

  /** A stone does not leave the site: it walks the visitor through the arch to its demo in the room. */
  const onStoneClick = useCallback(
    (event: ReactMouseEvent, slug: string) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(slug, "arch");
      const keyboard = event.detail === 0;
      enterRef.current?.(true, () => {
        if (keyboard) roomRef.current?.querySelector<HTMLElement>(".room-shot")?.focus({ preventScroll: true });
      });
      if (window.location.hash !== "#demos") window.history.pushState(window.history.state, "", "#demos");
    },
    [choose],
  );
  const onStoneChoice = useCallback((slug: string) => choose(slug, "arch"), [choose]);
  const describe = useCallback((demo: GateDemo) => TEXT[lang].stone(demo.label, demo.title), [lang]);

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
          {/* What a visitor sees of the arch once the page runs; see lib/archPaint.ts. The elements below it stay, unseen. */}
          <canvas className="arch-sheet" ref={sheetRef} aria-hidden="true" />
          <canvas className="arch-sheet" ref={ringRef} aria-hidden="true" />
          <div className="gate-arch" ref={archRef}>
            {/* What lies behind the arch on a wide screen: the chosen demo, dimmed where the headline stands. The picture and
                its two veils are drawn once and lie on layers of their own; the walk only moves and fades them. */}
            <div className="arch-back" aria-hidden="true">
              <svg className="arch-layer arch-photo" viewBox={PASSAGE_VIEW}>
                <defs>
                  <clipPath id={`${uid}-passage`}>
                    <path d={archPassage(WIDE)} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${uid}-passage)`}>
                  {seen.map((demo) => (
                    // Only the demos that were chosen are fetched at this size.
                    <image key={demo.slug} href={demo.wide} {...cover(PASSAGE_BOX, focus[demo.slug] ?? 0.5)} preserveAspectRatio="none" data-on={demo.slug === stone} />
                  ))}
                </g>
              </svg>
              <svg className="arch-layer arch-veil" viewBox={PASSAGE_VIEW}>
                <defs>
                  <radialGradient id={`${uid}-veil`} gradientUnits="userSpaceOnUse" cx="0" cy="-250" r="760">
                    <stop offset="0" stopColor="#070a12" stopOpacity="0.94" />
                    <stop offset="0.58" stopColor="#070a12" stopOpacity="0.86" />
                    <stop offset="1" stopColor="#070a12" stopOpacity="0.34" />
                  </radialGradient>
                </defs>
                <path d={archPassage(WIDE)} fill={`url(#${uid}-veil)`} />
              </svg>
              <svg className="arch-layer arch-veil" viewBox={PASSAGE_VIEW}>
                <defs>
                  <linearGradient id={`${uid}-floor`} gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="260">
                    <stop offset="0" stopColor="#070a12" stopOpacity="0" />
                    <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                  </linearGradient>
                </defs>
                <path d={archPassage(WIDE)} fill={`url(#${uid}-floor)`} />
              </svg>
            </div>
            <svg
              className="arch-svg"
              viewBox={`${ARCH_BOX.x} ${ARCH_BOX.y} ${ARCH_BOX.width} ${ARCH_BOX.height}`}
              aria-hidden="true"
              style={{ "--p0": TALL_REST.toFixed(4), "--py": TALL_BOX.y } as React.CSSProperties}
            >
              <defs>
                <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={gold1} />
                  <stop offset="0.5" stopColor={gold2} />
                  <stop offset="1" stopColor={gold3} />
                </linearGradient>
                <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0.6" stopColor="#070a12" stopOpacity="0" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                </linearGradient>
                <clipPath id={`${uid}-opening`}>
                  <path d={archOpening(TALL)} />
                </clipPath>
                <linearGradient id={`${uid}-curtain`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={CURTAIN.edge}>
                  <stop offset="0" stopColor="#070a12" stopOpacity="0" />
                  <stop offset="1" stopColor="#070a12" stopOpacity="1" />
                </linearGradient>
                <clipPath id={`${uid}-lower`}>
                  <rect x={TALL_BOX.x} y={0} width={TALL_BOX.width} height={TALL.legs + 18} />
                </clipPath>
                <clipPath id={`${uid}-below`}>
                  <rect x={CURTAIN.x} y={CURTAIN.y} width={CURTAIN.width} height={CURTAIN.height} />
                </clipPath>
              </defs>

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
              <path className="arch-rim" d={archPassage(WIDE)} aria-hidden="true" />
              <path className="arch-rim arch-rim-tall" d={archPassage(TALL)} aria-hidden="true" />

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
            </svg>

            <ArchWheel belt={belt} chosen={stone} focus={focus} label={t.arch} describe={describe} onChoose={onStoneChoice} onEnter={onStoneClick} phase={phaseRef} narrowQuery={NARROW_QUERY} hint={hintRef} clock={clockRef} />

            {/* The keystone stands in front of the wheel and never moves. */}
            <svg className="arch-key" viewBox={`${ARCH_BOX.x} ${ARCH_BOX.y} ${ARCH_BOX.width} ${ARCH_BOX.height}`} aria-hidden="true">
              {([WIDE, TALL] as const).map((build, index) => (
                <g key={index} className={index ? "key-tall" : "key-wide"}>
                  <g className="keystone">
                    <g transform={keyTransform(build)}>
                      <path className="key-joint" d={KEYSTONE_PATH} />
                      <path fill={`url(#${uid}-gold)`} d={KEYSTONE_PATH} />
                      <path fill="#070a12" d={KEYSTONE_A_PATH} />
                    </g>
                  </g>
                </g>
              ))}
            </svg>

            {/* On a phone the opening is a window onto the chosen demo, and the way into it. */}
            <a className="arch-door" href="#demos" draggable={false} data-slug={onStone.slug} aria-label={t.stone(onStone.label, onStone.title)} onClick={() => choose(onStone.slug, "arch")}>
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
              <Link className="btn" href={to("/#pricing")}>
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

          {/* Goes along with a cursor on the stones, until the visitor has turned the wheel once; see ArchWheel. */}
          <p className="gate-hint" ref={hintRef} aria-hidden="true">
            <span>
              <Icon name="spin" />
              {t.hint[0]}
              <i />
              {t.hint[1]}
            </span>
          </p>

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
              <p className="sub">{t.roomSub}</p>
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
              <a className="shot room-shot" href={current.open} target="_blank" rel="noopener" aria-label={`${current.title}. ${t.openFull}, ${t.newTab}`} onPointerDown={onSwipeStart} onPointerUp={onSwipeEnd} onPointerCancel={() => (swipeRef.current = null)} onClick={onShotClick}>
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
                        fetchPriority={slug === first.slug ? "low" : undefined}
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
                <a className="btn btn-primary" href={current.open} target="_blank" rel="noopener">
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
