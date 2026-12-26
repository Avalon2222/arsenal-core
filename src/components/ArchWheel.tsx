"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent, RefObject } from "react";
import { TALL, WIDE, wheelPlace, wheelStone, wheelStones, wheelTop } from "@/lib/arch";
import type { ArchBuild } from "@/lib/arch";
import type { GateDemo } from "@/lib/gateDemos";

/** The time a stone takes to reach the place of the one in front of it. */
const PLACE_MS = 3600;
/** The wheel comes to rest quickly under a cursor, and gathers speed a little more gently. */
const BRAKE_MS = 200;
const START_MS = 450;
/** The stones are laid first (see gate.css), then the wheel sets off. */
const FIRST_START_MS = 1500;
/** A cursor that only crosses the ring on its way elsewhere does not choose a demo. */
const DWELL_MS = 90;

/** How wide a screenshot is drawn on a stone: a third of the arch on a wide screen, over half of it on a phone. */
const STONE_SIZES = "(min-width: 1024px) 31vw, 58vw";

const SHAPE = { wide: wheelStone(WIDE), tall: wheelStone(TALL) };
const STONES = Array.from({ length: wheelStones(WIDE) }, (_, index) => index);

const numbers = (name: string, shape: typeof SHAPE.wide) => ({
  [`--${name}-x`]: shape.box.x,
  [`--${name}-y`]: -shape.box.y,
  [`--${name}-width`]: shape.box.width,
  [`--${name}-height`]: shape.box.height,
  [`--${name}-clip`]: shape.clip,
  [`--${name}-fx`]: shape.face.x,
  [`--${name}-fy`]: shape.face.y,
  [`--${name}-face`]: shape.face.size,
});
const GEOMETRY = { ...numbers("w", SHAPE.wide), ...numbers("t", SHAPE.tall), "--w-pitch": WIDE.pitch, "--t-pitch": TALL.pitch, "--w-top": wheelTop(WIDE), "--t-top": wheelTop(TALL) } as CSSProperties;

type Props = {
  /** Every demo in the order it comes round; the first ones stand on the arch when the page opens, from the foot on the left. */
  belt: GateDemo[];
  /** The demo behind the arch: its stone has the gold edge. */
  chosen: string;
  focus: Record<string, number>;
  label: string;
  describe: (demo: GateDemo) => string;
  onChoose: (slug: string) => void;
  onEnter: (event: ReactMouseEvent, slug: string) => void;
  /** Which part of the opener is on the screen; in the room behind the arch nobody sees the wheel. */
  phase: RefObject<"hero" | "room" | "both">;
  narrowQuery: string;
};

/**
 * The stones of the arch, turning like a wheel against the clock. Each stone is one link; its picture
 * and its name travel with it and stay upright. The wheel never stops by itself: only a cursor, a
 * finger or the keyboard focus on a stone holds it, and it goes on as soon as the stone is left.
 *
 * While it turns, every stone runs an endless animation that the browser plays without this script, so
 * work elsewhere on the page cannot make it stutter. The script steps in only to brake and to start.
 */
export const ArchWheel = memo(function ArchWheel({ belt, chosen, focus, label, describe, onChoose, onEnter, phase, narrowQuery }: Props) {
  const wheelRef = useRef<HTMLDivElement>(null);
  /** Which build is on the screen, and how many whole places the wheel has turned; together they say which demo each stone carries. */
  const [round, setRound] = useState<{ build: ArchBuild; turn: number }>({ build: WIDE, turn: 0 });
  const chooseRef = useRef(onChoose);
  useEffect(() => {
    chooseRef.current = onChoose;
  }, [onChoose]);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const narrow = window.matchMedia(narrowQuery);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let build = WIDE;
    /** Places turned since the page opened. */
    let turn = 0;
    let animations: { animation: Animation; offset: number }[] = [];
    /** Set while the browser plays the animations by itself: the moment on its clock at which `turn` was 0. */
    let origin: number | null = null;
    let speed = 0;
    let frame = 0;
    let last = 0;
    let shown = 0;
    /** Where the wheel has to go before it may rest: a stone that got the focus out of sight is brought round. */
    let target: number | null = null;

    let mouse: { x: number; y: number } | null = null;
    let over: Element | null = null;
    let overSince = 0;
    let picked = false;
    let pressed = false;
    let focused: Element | null = null;
    let scrolledAt = -1000;
    let inView = true;
    let ready = false;

    const clock = () => Number(document.timeline.currentTime ?? performance.now());
    const now = () => (origin === null ? turn : (clock() - origin) / PLACE_MS);

    /** Tells React which demos are due. The stones concerned are below the springline, where nobody sees the change. */
    const deal = () => {
      const half = wheelStones(build) / 2;
      const step = Math.floor(wheelTop(build) + turn - half);
      if (step === shown) return;
      shown = step;
      setRound({ build, turn });
    };

    const place = () => {
      for (const { animation, offset } of animations) animation.currentTime = (turn + offset) * PLACE_MS;
    };
    /** Takes the stones over from the browser. */
    const grab = () => {
      if (origin === null) return;
      turn = now();
      origin = null;
      for (const { animation } of animations) animation.pause();
      place();
    };
    /** Hands them back: from here on they turn at full speed without this script. */
    const release = () => {
      const time = clock();
      origin = time - turn * PLACE_MS;
      for (const { animation, offset } of animations) animation.startTime = time - (turn + offset) * PLACE_MS;
    };

    const setUp = () => {
      grab();
      for (const { animation } of animations) animation.cancel();
      animations = [];
      build = narrow.matches ? TALL : WIDE;
      const stones = wheelStones(build);
      const reach = (stones * build.pitch) / 2;
      const timing = { duration: stones * PLACE_MS, iterations: Infinity, easing: "linear" };
      if (!still.matches && belt.length > stones) {
        wheel.querySelectorAll<HTMLElement>(".stone").forEach((stone, index) => {
          const face = stone.querySelector<HTMLElement>(".stone-face");
          if (index >= stones || !face) return;
          // One whole lap extra keeps the time positive.
          const offset = wheelTop(build) + stones / 2 - index + stones;
          for (const [element, sign] of [
            [stone, 1],
            [face, -1],
          ] as const) {
            const animation = element.animate([{ transform: `rotate(${reach * sign}deg)` }, { transform: `rotate(${-reach * sign}deg)` }], timing);
            animation.pause();
            animations.push({ animation, offset });
          }
        });
        place();
      }
      shown = Number.NaN;
      deal();
    };

    const visible = () => !document.hidden && inView && phase.current !== "room";
    const held = () => pressed || focused !== null || over !== null;

    const run = (time: number) => {
      const passed = Math.min(50, time - last);
      last = time;
      frame = 0;
      if (target !== null) {
        const left = target - turn;
        turn = Math.abs(left) < 0.002 ? target : turn + left * Math.min(1, passed / 90);
        if (turn === target) target = null;
        place();
        deal();
        speed = 0;
        frame = requestAnimationFrame(run);
        return;
      }
      const wanted = held() ? 0 : 1;
      const change = passed / (wanted ? START_MS : BRAKE_MS);
      speed = wanted ? Math.min(1, speed + change) : Math.max(0, speed - change);
      turn += (speed * speed * (3 - 2 * speed) * passed) / PLACE_MS;
      place();
      if (speed === wanted) {
        if (wanted) release();
        return;
      }
      frame = requestAnimationFrame(run);
    };

    /** Compares what the wheel does with what it should do, and starts the change if there is one. */
    const settle = () => {
      if (!animations.length || !ready) return;
      if (!visible()) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        grab();
        speed = 0;
        return;
      }
      if (frame) return;
      const turning = origin !== null;
      if (target === null && turning === !held()) return;
      grab();
      last = performance.now();
      frame = requestAnimationFrame(run);
    };

    /** The stone under the resting cursor, asked anew because stones also move under a cursor that does not. */
    const look = (element?: Element | null) => {
      const hit = mouse ? (element ?? document.elementFromPoint(mouse.x, mouse.y)) : null;
      const stone = hit?.closest(".stone") ?? null;
      if (stone === over) return;
      over = stone;
      overSince = performance.now();
      picked = false;
    };

    const beat = () => {
      // Out of sight the wheel rests, and there is nothing to look after.
      if (!visible() && origin === null && !frame) return;
      const time = performance.now();
      if (focused && document.activeElement !== focused) focused = null;
      turn = now();
      deal();
      // While the page scrolls, the stones pass under the cursor; that is no reason to stop and not a choice.
      if (time - scrolledAt < 160) over = null;
      else if (mouse && visible()) look();
      if (over && !picked && time - overSince >= DWELL_MS && window.scrollY < 48) {
        picked = true;
        const slug = (over as HTMLElement).dataset.slug;
        if (slug) chooseRef.current(slug);
      }
      settle();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mouse = { x: event.clientX, y: event.clientY };
      if (performance.now() - scrolledAt < 160) return;
      look(event.target instanceof Element ? event.target : null);
      settle();
    };
    const onLeave = () => {
      mouse = null;
      over = null;
      settle();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !(event.target instanceof Element) || !event.target.closest(".stone")) return;
      pressed = true;
      settle();
    };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      settle();
    };
    const onScroll = () => {
      scrolledAt = performance.now();
    };
    const onFocus = (event: FocusEvent) => {
      const stone = event.target instanceof Element ? event.target.closest<HTMLElement>(".stone") : null;
      // A click also leaves the focus on a stone, but only the keyboard asks the wheel to wait.
      if (!stone?.matches(":focus-visible")) return;
      focused = stone;
      turn = now();
      const angle = (wheelPlace(build, Number(stone.dataset.stone), turn) - wheelTop(build) - turn) * build.pitch;
      // Bring it into full view if it is below the springline or behind the keystone.
      const edge = 90 - build.pitch / 2;
      const spot = angle > edge ? edge : angle < -edge ? -edge : Math.abs(angle) < build.pitch * 0.9 ? build.pitch : angle;
      if (spot !== angle && animations.length) target = turn + (angle - spot) / build.pitch;
      if (stone.dataset.slug) chooseRef.current(stone.dataset.slug);
      settle();
    };
    const onBlur = () => {
      focused = null;
      settle();
    };

    const watcher = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? true;
      settle();
    });
    watcher.observe(wheel);
    setUp();
    const starter = window.setTimeout(() => {
      ready = true;
      settle();
    }, FIRST_START_MS);
    const timer = window.setInterval(beat, 80);
    const rebuild = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      speed = 0;
      target = null;
      setUp();
      settle();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", settle);
    wheel.addEventListener("focusin", onFocus);
    wheel.addEventListener("focusout", onBlur);
    narrow.addEventListener("change", rebuild);
    still.addEventListener("change", rebuild);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(starter);
      window.clearInterval(timer);
      watcher.disconnect();
      for (const { animation } of animations) animation.cancel();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", settle);
      wheel.removeEventListener("focusin", onFocus);
      wheel.removeEventListener("focusout", onBlur);
      narrow.removeEventListener("change", rebuild);
      still.removeEventListener("change", rebuild);
    };
  }, [belt.length, narrowQuery, phase]);

  const demoAt = (place: number) => belt[((place % belt.length) + belt.length) % belt.length]!;
  const used = wheelStones(round.build);

  // The pictures that come up next are fetched ahead, so a stone never rises empty.
  const ahead = useMemo(() => {
    const highest = Math.max(...STONES.slice(0, used).map((stone) => wheelPlace(round.build, stone, round.turn)));
    return [highest + 1, highest + 2];
  }, [round, used]);
  useEffect(() => {
    for (const next of ahead) {
      const demo = belt[next % belt.length];
      if (!demo) continue;
      const image = new Image();
      image.sizes = STONE_SIZES;
      image.srcset = demo.stone;
    }
  }, [ahead, belt]);

  return (
    <div className="wheel" ref={wheelRef} role="group" aria-label={label} style={GEOMETRY}>
      {STONES.map((stone) => {
        // The arch of a phone has fewer stones; gate.css hides the last ones there.
        const demo = demoAt(stone < used ? wheelPlace(round.build, stone, round.turn) : stone);
        const start = wheelPlace(WIDE, stone, 0);
        return (
          <a
            key={stone}
            className="stone"
            href="#demos"
            data-stone={stone}
            data-slug={demo.slug}
            data-on={demo.slug === chosen}
            aria-label={describe(demo)}
            draggable={false}
            style={{ "--place": start, "--order": Math.max(0, wheelTop(WIDE) - Math.abs(start - wheelTop(WIDE))) } as CSSProperties}
            onClick={(event) => onEnter(event, demo.slug)}
          >
            <span className="stone-in">
              {/* Stays where the stone was while the stone itself moves out a little, so its edge does not flicker under the cursor. */}
              <span className="stone-hit" />
              <span className="stone-body">
                <span className="stone-cut">
                  <span className="stone-face">
                    <img key={demo.slug} src={demo.thumb} srcSet={demo.stone} sizes={STONE_SIZES} alt="" loading={stone < wheelStones(TALL) ? undefined : "lazy"} decoding="async" draggable={false} style={{ objectPosition: `${(focus[demo.slug] ?? 0.5) * 100}% 50%` }} />
                    <i className="stone-dim" />
                    <b className="stone-tag">{demo.label}</b>
                  </span>
                </span>
                {(["wide", "tall"] as const).map((name) => (
                  <svg key={name} className={`stone-line stone-line-${name}`} viewBox={`0 0 ${SHAPE[name].box.width} ${SHAPE[name].box.height}`} aria-hidden="true">
                    <path className="stone-edge" d={SHAPE[name].d} />
                  </svg>
                ))}
              </span>
            </span>
          </a>
        );
      })}
    </div>
  );
});
