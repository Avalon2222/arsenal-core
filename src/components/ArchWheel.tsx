"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CSSProperties, MouseEvent as ReactMouseEvent, RefObject } from "react";
import { ARCH_OUTER, TALL, WIDE, wheelPhase, wheelPlace, wheelPull, wheelStone, wheelStones, wheelTop } from "@/lib/arch";
import type { ArchBuild } from "@/lib/arch";
import type { WheelClock } from "@/lib/archPaint";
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
/** A hand may tremble this far before a click becomes a turn. */
const SLOP = { mouse: 5, touch: 8 };
/** After a push the wheel coasts back to its own pace; each time this long passes, about two thirds of the push is gone. */
const COAST_MS = 480;
/** The hardest push that counts, and the point where a push is over, in times the pace of the wheel. */
const PUSH_MAX = 42;
const PUSH_OVER = 0.08;
/** The width of .wheel in gate.css, in units of the drawing. */
const WHEEL_WIDTH = 2200;
/** Where a hand can take hold: the stones, and in front of them the logo and the opening on a phone, which stay where they are. A finger may miss them a little. */
const HANDLES = { mouse: ".stone, .arch-key path, .arch-door", touch: ".gate-arch" };

/** How wide a screenshot is drawn on a stone: a third of the arch on a wide screen, over half of it on a phone. */
export const STONE_SIZES = "(min-width: 1024px) 31vw, 58vw";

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

function fetchStone(demo?: GateDemo) {
  if (!demo) return;
  const image = new Image();
  image.sizes = STONE_SIZES;
  image.srcset = demo.stone;
}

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
  /** The note beside the cursor that says the wheel can be turned; it is gone once somebody has done so. */
  hint: RefObject<HTMLElement | null>;
  /** Filled in here, for the painter that draws the stones: where the wheel stands at this moment. */
  clock: RefObject<WheelClock | null>;
};

/** A hand on the wheel: a pressed mouse button or a finger. It only turns the wheel once it has moved a little. */
type Hand = {
  id: number;
  x: number;
  y: number;
  turning: boolean;
  /** A finger on the stones turns the wheel wherever it goes; one on the logo or in the opening only when it starts out sideways. */
  ring: boolean;
  /** Taken hold of inside the ring, where only the way to the left or right counts. */
  inside: boolean;
  /** The last moments of the turn, to know how hard the wheel was pushed when the hand lets go. */
  trail: { time: number; turn: number }[];
};

/**
 * The stones of the arch, turning like a wheel against the clock. Each stone is one link; its picture
 * and its name travel with it and stay upright. The wheel never stops by itself: only a cursor, a
 * finger or the keyboard focus on a stone holds it, and it goes on as soon as the stone is left.
 * It can also be turned by hand, both ways: dragged with the mouse, swiped with a finger, or with the
 * arrow keys. A push lets it coast before it falls back into its own pace.
 *
 * While it turns, every stone runs an endless animation that the browser plays without this script, so
 * work elsewhere on the page cannot make it stutter. The script steps in only to brake, to start and
 * to follow a hand.
 */
export const ArchWheel = memo(function ArchWheel({ belt, chosen, focus, label, describe, onChoose, onEnter, phase, narrowQuery, hint, clock: clockRef }: Props) {
  const wheelRef = useRef<HTMLDivElement>(null);
  /** Which build is on the screen, and how many whole places the wheel has turned; together they say which demo each stone carries. */
  const [round, setRound] = useState<{ build: ArchBuild; turn: number }>({ build: WIDE, turn: 0 });
  /** Set by the first turn by hand: from then on every demo may be asked for at any moment. */
  const [handled, setHandled] = useState(false);
  const chooseRef = useRef(onChoose);
  useEffect(() => {
    chooseRef.current = onChoose;
  }, [onChoose]);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const arch = wheel.closest<HTMLElement>(".gate-arch");
    const narrow = window.matchMedia(narrowQuery);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let build = WIDE;
    /** Places turned since the page opened. */
    let turn = 0;
    let animations: { animation: Animation; stone: number }[] = [];
    /** Set while the browser plays the animations by itself: the moment on its clock at which `turn` was 0. */
    let origin: number | null = null;
    let speed = 0;
    let frame = 0;
    let last = 0;
    let shown = 0;
    /** Where the wheel has to go before it may rest: a stone that got the focus out of sight is brought round. */
    let target: number | null = null;
    let hand: Hand | null = null;
    /** How fast the wheel coasts after a push, in times its own pace; negative is with the clock. */
    let push: number | null = null;
    /** A click that ends a turn, or that only caught the coasting wheel, is not a click on a stone. */
    let clickless = -1000;
    /** Whether the note beside the cursor is still needed. */
    let teach = true;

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
    const deal = (atOnce = false) => {
      const half = wheelStones(build) / 2;
      const step = Math.floor(wheelTop(build) + turn - half);
      if (step === shown) return;
      shown = step;
      const next = { build, turn };
      // A pushed wheel is so fast that a demo dealt a frame late would be seen changing.
      if (atOnce) flushSync(() => setRound(next));
      else setRound(next);
    };

    const place = () => {
      for (const { animation, stone } of animations) animation.currentTime = wheelPhase(build, stone, turn) * PLACE_MS;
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
      for (const { animation, stone } of animations) animation.startTime = time - wheelPhase(build, stone, turn) * PLACE_MS;
    };

    const setUp = () => {
      grab();
      for (const { animation } of animations) animation.cancel();
      animations = [];
      build = narrow.matches ? TALL : WIDE;
      const stones = wheelStones(build);
      const reach = (stones * build.pitch) / 2;
      const timing = { duration: stones * PLACE_MS, iterations: Infinity, easing: "linear" };
      if (belt.length > stones) {
        wheel.querySelectorAll<HTMLElement>(".stone").forEach((stone, index) => {
          const face = stone.querySelector<HTMLElement>(".stone-face");
          if (index >= stones || !face) return;
          for (const [element, sign] of [
            [stone, 1],
            [face, -1],
          ] as const) {
            const animation = element.animate([{ transform: `rotate(${reach * sign}deg)` }, { transform: `rotate(${-reach * sign}deg)` }], timing);
            animation.pause();
            animations.push({ animation, stone: index });
          }
        });
        place();
      }
      shown = Number.NaN;
      deal();
    };

    const visible = () => !document.hidden && inView && phase.current !== "room";
    // Without motion the wheel never turns by itself, only by hand.
    const held = () => still.matches || pressed || focused !== null || over !== null;

    const run = (time: number) => {
      const passed = Math.min(50, time - last);
      last = time;
      frame = 0;
      if (hand?.turning) {
        // The hand has already set the turn; one step per frame is all there is to show.
        place();
        deal(true);
        return;
      }
      if (push !== null) {
        const pace = held() ? 0 : 1;
        const rest = Math.exp(-passed / COAST_MS);
        turn += (pace * passed + (push - pace) * COAST_MS * (1 - rest)) / PLACE_MS;
        push = pace + (push - pace) * rest;
        const spent = Math.abs(push - pace) < PUSH_OVER;
        if (spent) push = null;
        speed = spent ? pace : 0;
        place();
        deal(true);
        if (!spent) frame = requestAnimationFrame(run);
        else if (pace) release();
        return;
      }
      if (target !== null) {
        const left = target - turn;
        turn = Math.abs(left) < 0.002 || still.matches ? target : turn + left * Math.min(1, passed / 90);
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
        push = null;
        letGo(false);
        return;
      }
      if (frame || hand?.turning) return;
      const turning = origin !== null;
      if (target === null && turning === !held()) return;
      grab();
      last = performance.now();
      frame = requestAnimationFrame(run);
    };

    /** Where a hand is, seen from the centre of the wheel and in the units of the drawing. */
    const seen = (x: number, y: number, inside: boolean) => {
      const box = wheel.getBoundingClientRect();
      const unit = box.width / WHEEL_WIDTH;
      return { x: (x - box.x - box.width / 2) / unit, y: inside ? -build.inner : (y - box.bottom) / unit };
    };

    /** The hand has moved far enough: from here on the wheel follows it. */
    const takeHold = (held: Hand, time: number) => {
      grab();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      speed = 0;
      push = null;
      target = null;
      over = null;
      focused = null;
      ready = true;
      held.turning = true;
      held.trail = [{ time, turn }];
      wheel.setPointerCapture(held.id);
      wheel.setAttribute("data-turning", "");
      teach = false;
      note(null);
      setHandled(true);
    };

    /** The hand is gone. What it gave the wheel in the last moments lets it coast on. */
    const letGo = (pushed: boolean, left = performance.now()) => {
      const was = hand;
      hand = null;
      pressed = false;
      if (!was?.turning) return;
      const time = performance.now();
      clickless = time;
      wheel.removeAttribute("data-turning");
      if (!pushed || still.matches) return;
      const end = was.trail.at(-1)!;
      const start = was.trail.find((moment) => end.time - moment.time < 90) ?? end;
      const pace = left - end.time < 70 && end.time > start.time ? ((end.turn - start.turn) / (end.time - start.time)) * PLACE_MS : 0;
      push = Math.max(-PUSH_MAX, Math.min(PUSH_MAX, pace));
      last = time;
      if (!frame) frame = requestAnimationFrame(run);
    };

    /** Keeps the note beside the cursor while that is on a stone. */
    const note = (at: { x: number; y: number } | null) => {
      const element = hint.current;
      if (!element) return;
      element.toggleAttribute("data-show", at !== null);
      if (!at) return;
      const width = element.offsetWidth;
      const home = element.offsetParent?.getBoundingClientRect();
      const left = at.x + 18 + width > document.documentElement.clientWidth - 8 ? at.x - 12 - width : at.x + 18;
      element.style.transform = `translate(${Math.round(left - (home?.x ?? 0))}px, ${Math.round(at.y + 20 - (home?.y ?? 0))}px)`;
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
      if (hand?.turning) return;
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

    /** Turns the wheel with the hand, as soon as it is clear that the hand means to. */
    const drag = (held: Hand, event: PointerEvent) => {
      const { clientX: x, clientY: y } = event;
      if (!held.turning) {
        const across = Math.abs(x - held.x);
        const down = Math.abs(y - held.y);
        if (Math.hypot(across, down) < (event.pointerType === "mouse" ? SLOP.mouse : SLOP.touch)) return;
        // Beside the stones a finger that moves up or down scrolls the page.
        if (event.pointerType !== "mouse" && !held.ring && across < down) return;
        takeHold(held, event.timeStamp);
        // The stones still moved while a finger made up its mind; under a cursor they were at rest, so nothing is lost there.
        if (event.pointerType !== "mouse") {
          held.x = x;
          held.y = y;
        }
      }
      turn += wheelPull(build, seen(held.x, held.y, held.inside), seen(x, y, held.inside));
      held.x = x;
      held.y = y;
      // When the hand moved, not when a busy device got round to it: otherwise a push on a slow one counts as none.
      const time = event.timeStamp;
      held.trail.push({ time, turn });
      while (held.trail.length > 2 && time - held.trail[0]!.time > 120) held.trail.shift();
      if (!frame) frame = requestAnimationFrame(run);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse = { x: event.clientX, y: event.clientY };
      if (hand?.id === event.pointerId) {
        // The button was let go where the page could not see it.
        if (event.pointerType === "mouse" && !(event.buttons & 1)) onUp(event);
        else if (animations.length && visible()) {
          // A busy device hands over several moves at once; the wheel takes every one of them.
          const moves = event.getCoalescedEvents?.() ?? [];
          for (const move of moves.length ? moves : [event]) drag(hand, move);
        }
        if (hand?.turning) return;
      }
      if (event.pointerType !== "mouse" || performance.now() - scrolledAt < 160) return;
      look(event.target instanceof Element && event.target !== wheel ? event.target : null);
      if (teach) note(over && !still.matches ? mouse : null);
      settle();
    };
    const onLeave = () => {
      if (hand?.turning) return;
      mouse = null;
      over = null;
      if (teach) note(null);
      settle();
    };
    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || event.ctrlKey || !(event.target instanceof Element)) return;
      // One whose end got lost must not keep the next one out.
      if (hand) letGo(false);
      if (!event.target.closest(event.pointerType === "mouse" ? HANDLES.mouse : HANDLES.touch)) return;
      const from = seen(event.clientX, event.clientY, false);
      const reach = Math.hypot(from.x, from.y);
      const stone = event.target.closest(".stone") !== null;
      // The joints between the stones belong to them: a thumb does not see the difference. Once the walk has begun
      // the stones grow over the whole screen, and there the finger has to be able to go on scrolling.
      const ring = !arch?.hasAttribute("data-walk") && (stone || (reach >= build.inner && reach <= ARCH_OUTER && from.y < 0 && !event.target.closest(".arch-key")));
      hand = { id: event.pointerId, x: event.clientX, y: event.clientY, turning: false, ring, inside: !stone && reach < build.inner, trail: [] };
      // The logo and the opening are no stones: only a turn, not a touch, stops the wheel there.
      pressed = ring || stone;
      clickless = -1000;
      if (push !== null) {
        // A hand on the coasting wheel stops it, and that is all it wanted.
        if (Math.abs(push) > 4) clickless = Number.POSITIVE_INFINITY;
        push = null;
        speed = 0;
      }
      settle();
    };
    const onUp = (event: PointerEvent) => {
      if (hand?.id !== event.pointerId) return;
      if (clickless > 0) clickless = performance.now();
      letGo(event.type !== "pointercancel", event.timeStamp);
      if (event.pointerType === "mouse") look();
      settle();
    };
    /** Keeps the page where it is while a finger turns the wheel. Safari would otherwise start to scroll halfway through a turn. */
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!hand || !touch || event.touches.length > 1 || !event.cancelable) return;
      const sideways = Math.abs(touch.clientX - hand.x) > Math.abs(touch.clientY - hand.y);
      if (hand.turning || hand.ring || sideways) event.preventDefault();
    };
    /** A thumb that rests on a stone is about to turn the wheel, not to ask for the menu of a link. */
    const onMenu = (event: Event) => {
      if (hand?.ring && (event as PointerEvent).pointerType !== "mouse") event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      if (event.detail === 0 || performance.now() - clickless > 250 || !(event.target instanceof Element) || !event.target.closest(".gate-arch")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const onScroll = () => {
      scrolledAt = performance.now();
      if (teach) note(null);
    };
    /** The arrow keys go from stone to stone and, past the last one in view, turn the wheel. */
    const onKey = (event: KeyboardEvent) => {
      const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      const stone = event.target instanceof Element ? event.target.closest<HTMLElement>(".stone") : null;
      if (!by || !stone || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const at = now();
      const next = wheelPlace(build, Number(stone.dataset.stone), at) + by;
      for (const other of wheel.querySelectorAll<HTMLElement>(".stone")) {
        const index = Number(other.dataset.stone);
        if (index < wheelStones(build) && wheelPlace(build, index, at) === next) other.focus({ preventScroll: true });
      }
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
    clockRef.current = { build: () => build, turn: now, handled: () => !teach };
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
      letGo(false);
      push = null;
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
    arch?.addEventListener("touchmove", onTouch, { passive: false });
    arch?.addEventListener("contextmenu", onMenu);
    // Before anybody else hears of a click: the opener walks to the demos on one.
    window.addEventListener("click", onClick, true);
    wheel.addEventListener("keydown", onKey);
    wheel.addEventListener("focusin", onFocus);
    wheel.addEventListener("focusout", onBlur);
    narrow.addEventListener("change", rebuild);
    still.addEventListener("change", rebuild);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      clockRef.current = null;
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
      arch?.removeEventListener("touchmove", onTouch);
      arch?.removeEventListener("contextmenu", onMenu);
      window.removeEventListener("click", onClick, true);
      wheel.removeEventListener("keydown", onKey);
      wheel.removeEventListener("focusin", onFocus);
      wheel.removeEventListener("focusout", onBlur);
      narrow.removeEventListener("change", rebuild);
      still.removeEventListener("change", rebuild);
    };
  }, [belt.length, narrowQuery, phase, hint, clockRef]);

  const demoAt = (place: number) => belt[((place % belt.length) + belt.length) % belt.length]!;
  const used = wheelStones(round.build);

  // The pictures that come up next are fetched ahead, so a stone never rises empty.
  const ahead = useMemo(() => {
    const highest = Math.max(...STONES.slice(0, used).map((stone) => wheelPlace(round.build, stone, round.turn)));
    return [highest + 1, highest + 2];
  }, [round, used]);
  useEffect(() => {
    if (!handled) for (const next of ahead) fetchStone(belt[next % belt.length]);
  }, [ahead, belt, handled]);
  // Turned by hand it may go either way and fast, so the rest is fetched at once.
  useEffect(() => {
    if (handled) belt.forEach(fetchStone);
  }, [belt, handled]);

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
