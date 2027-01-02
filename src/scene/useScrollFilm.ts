"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { Film, FilmSource, FilmState } from "./film";
import { Pace } from "./pace";
import { noteQuality } from "./slow";

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Fades in from a to b, holds, then fades out from c to d. */
const band = (p: number, a: number, b: number, c: number, d: number) => Math.min(smooth(span(p, a, b)), 1 - smooth(span(p, c, d)));

/** So long the scene stands still before it is drawn sharply. */
const SHARPEN_MS = 220;

type FrameInfo<S extends FilmSource> = {
  /** Scroll position inside the scene, 0 to 1, already smoothed. */
  p: number;
  now: number;
  /** When the scene became ready to show, 0 until then. */
  born: number;
  shot: S;
};

type Options<S extends FilmSource> = {
  root: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  shots: () => { wide: S; tall: S };
  /** Called every frame: turns the scroll position into the state of the scene. */
  frame: (info: FrameInfo<S>) => Partial<FilmState>;
  /** How open the lens may be at this scroll position (0 to 1), and whether it may wander by itself. */
  lens: (p: number) => { open: number; wander: boolean };
  /** Called after drawing, for example to place labels. */
  after?: (info: FrameInfo<S> & { film: Film }) => void;
};

/**
 * Ties the scroll position to the 3D scene. Elements with data-band="a,b,c,d" fade in and out
 * over that part of the scroll. Does nothing when the visitor asks for less motion: the
 * stylesheet shows the same content as a plain block instead.
 */
export function useScrollFilm<S extends FilmSource>({ root, canvas, shots, frame, lens, after }: Options<S>) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const live = useRef({ shots, frame, lens, after });
  useEffect(() => {
    live.current = { shots, frame, lens, after };
  });

  useEffect(() => {
    const host = root.current;
    const surface = canvas.current;
    if (!host || !surface || failed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tallQuery = window.matchMedia("(max-aspect-ratio: 4/5)");
    const pick = () => live.current.shots()[tallQuery.matches ? "tall" : "wide"];
    let film: Film | null = null;
    let shot = pick();
    let raf = 0;
    let alive = true;
    let near = false;
    let wanted = false;
    let current = -1;
    let born = 0;
    let lastKey = "";
    let lastTime = 0;
    /** Counts the scenes that were started: only the newest one may report back. */
    let turn = 0;
    let drew = false;
    /** When the scene last moved, and whether it has been drawn with every pixel since. */
    let moved = 0;
    let sharp = true;
    const pace = new Pace((quality) => {
      noteQuality("film", quality);
      return film?.setQuality(quality) ?? false;
    });
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    /** Lens position in CSS pixels on the stage. `held` while a pointer is over the scene. */
    const glass = { x: 0, y: 0, tx: 0, ty: 0, radius: 0, held: false, used: false, placed: false };

    const layers = Array.from(host.querySelectorAll<HTMLElement>("[data-band]")).map((node) => ({
      node,
      range: node.dataset.band!.split(",").map(Number) as [number, number, number, number],
      shown: -1,
    }));

    const start = async (which: S) => {
      const mine = ++turn;
      let next: Film | null = null;
      try {
        const { Film: Engine } = await import("./film");
        if (!alive || mine !== turn) return;
        next = new Engine(surface, which);
        await next.load();
        if (!alive || mine !== turn) return next.dispose();
        film?.dispose();
        film = next;
        pace.reset();
        shot = which;
        born ||= performance.now();
        lastKey = "";
        setReady(true);
      } catch {
        next?.dispose();
        if (alive && mine === turn) setFailed(true);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!near) return;
      raf = requestAnimationFrame(tick);
      const box = host.getBoundingClientRect();
      const range = Math.max(1, box.height - window.innerHeight);
      const target = clamp01(-box.top / range);
      // Time-based smoothing, so it feels the same at 60 Hz and 120 Hz.
      const gap = now - (lastTime || now);
      const dt = Math.min(120, gap);
      lastTime = now;
      if (current < 0) current = target;
      current += (target - current) * (1 - Math.exp(-dt / 115));
      if (Math.abs(target - current) < 0.00015) current = target;
      const p = current;
      const follow = 1 - Math.exp(-dt / 260);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;

      for (const layer of layers) {
        const value = Math.round(band(p, ...layer.range) * 1000) / 1000;
        if (value === layer.shown) continue;
        layer.shown = value;
        layer.node.style.opacity = String(value);
        layer.node.style.transform = `translate3d(0, ${(1 - value) * 18}px, 0)`;
        layer.node.style.visibility = value < 0.004 ? "hidden" : "visible";
      }

      const info = { p, now, born, shot };
      const state = live.current.frame(info);
      const visible = box.top < window.innerHeight && box.bottom > 0;
      if (!film || !visible) return;

      // The lens follows the pointer. Until someone uses it, it wanders to show that it is there.
      const { clientWidth: w, clientHeight: h } = surface;
      const allowed = live.current.lens(p);
      const wander = allowed.wander && !glass.held && !glass.used && now - born > 1600;
      if (wander) {
        const t = (now - born) / 1000;
        const upright = h > w;
        // Clear of the title: on the right on wide screens, near the top on phones.
        glass.tx = w * ((upright ? 0.5 : 0.71) + Math.sin(t * 0.55) * (upright ? 0.24 : 0.15));
        glass.ty = h * ((upright ? 0.22 : 0.44) + Math.sin(t * 0.83 + 1) * (upright ? 0.025 : 0.1));
      }
      if (!glass.placed && (wander || glass.held)) {
        glass.x = glass.tx;
        glass.y = glass.ty;
        glass.placed = true;
      }
      const wanted = wander || glass.held ? allowed.open * Math.min(190, Math.max(74, Math.min(w, h) * 0.2)) : 0;
      const chase = 1 - Math.exp(-dt / (glass.held ? 70 : 220));
      glass.x += (glass.tx - glass.x) * chase;
      glass.y += (glass.ty - glass.y) * chase;
      glass.radius += (wanted - glass.radius) * (1 - Math.exp(-dt / 150));
      if (glass.radius < 0.6 && wanted === 0) {
        glass.radius = 0;
        glass.placed = false;
      }

      film.setPointer(pointer.x, pointer.y);
      film.setLens(glass.x, glass.y, glass.radius);
      const lensKey = glass.radius ? `${glass.x.toFixed(1)}|${glass.y.toFixed(1)}|${glass.radius.toFixed(1)}` : "";
      const key = `${Object.values(state).map((n) => (n as number).toFixed(4)).join("|")}|${pointer.x.toFixed(3)}|${pointer.y.toFixed(3)}|${lensKey}`;
      if (key !== lastKey) {
        lastKey = key;
        moved = now;
        if (sharp && pace.quality < 1) film.setQuality(pace.quality);
        sharp = pace.quality === 1;
        // Two pictures in a row show how long one takes on this device. A new size empties the canvas, so it comes first.
        if (drew) pace.frame(gap);
        film.set(state);
        film.render();
        drew = true;
      } else {
        drew = false;
        // A device that needs fewer pixels while the scene moves gets all of them once it stands still.
        if (!sharp && now - moved > SHARPEN_MS) {
          film.setQuality(1);
          film.render();
          sharp = true;
        }
      }
      live.current.after?.({ ...info, film });
    };

    // The scene and its pictures only load when it is about to be seen, so the page stays light.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        host.toggleAttribute("data-far", !near);
        if (!near) return;
        lastTime = 0;
        if (!raf) raf = requestAnimationFrame(tick);
        if (!wanted) {
          wanted = true;
          void start(shot);
        }
      },
      { rootMargin: "80% 0px" },
    );
    watcher.observe(host);

    const aim = (event: PointerEvent) => {
      const box = surface.getBoundingClientRect();
      glass.tx = event.clientX - box.left;
      glass.ty = event.clientY - box.top;
      glass.held = true;
      if (event.pointerType !== "touch") glass.used = true;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
      }
      aim(event);
    };
    const onLeave = () => {
      glass.held = false;
    };
    const onResize = () => {
      film?.resize();
      lastKey = "";
    };
    // A phone may take the graphics memory back while the page is in the background. The scene is then built again.
    const onLost = (event: Event) => {
      event.preventDefault();
      turn++;
      film = null;
      setReady(false);
    };
    const onRestored = () => void start(shot);
    const onFlip = () => {
      const next = pick();
      if (wanted) void start(next);
      else shot = next;
    };
    // On a touch screen the browser takes over as soon as the page scrolls (pointercancel), and the lens closes.
    host.addEventListener("pointerdown", aim, { passive: true });
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);
    window.addEventListener("resize", onResize);
    surface.addEventListener("webglcontextlost", onLost);
    surface.addEventListener("webglcontextrestored", onRestored);
    tallQuery.addEventListener("change", onFlip);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      host.removeEventListener("pointerdown", aim);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("resize", onResize);
      surface.removeEventListener("webglcontextlost", onLost);
      surface.removeEventListener("webglcontextrestored", onRestored);
      tallQuery.removeEventListener("change", onFlip);
      film?.dispose();
      for (const { node } of layers) node.removeAttribute("style");
    };
  }, [root, canvas, failed]);

  return { ready, failed };
}
