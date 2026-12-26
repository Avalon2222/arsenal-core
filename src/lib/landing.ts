/**
 * Brings the page to one spot and makes sure it is still there when everything has loaded.
 *
 * The browser decides where a scroll ends the moment it starts. If something above the target changes
 * its height on the way, for example the house scene falling back to a plain picture, it stops at the
 * old place and the visitor reads another section than the one they asked for.
 */

type Block = "start" | "center";
type Options = {
  block?: Block;
  /** Glide there instead of jumping; without motion it always jumps. */
  smooth?: boolean;
  /** How long the spot is kept once the page has arrived and finished loading. */
  keep?: number;
};

/** What a visitor does to move the page by hand. It always wins. */
const HANDS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
/** A glide that has not moved for this long has ended, by itself or against the end of the page. */
const STILL_MS = 160;
/** Closer than this is where it should be. */
const NEAR = 2;

let letGo: (() => void) | null = null;

/** The scroll position that puts the target in its place, as far as the page reaches. */
function aim(target: Element, block: Block): number {
  const page = document.documentElement;
  const box = target.getBoundingClientRect();
  const header = Number.parseFloat(getComputedStyle(page).scrollPaddingTop) || 0;
  const wanted = block === "start" ? box.top - header : box.top + box.height / 2 - (window.innerHeight + header) / 2;
  return Math.max(0, Math.min(page.scrollHeight - page.clientHeight, window.scrollY + wanted));
}

export function landAt(target: Element, { block = "start", smooth = false, keep = 2500 }: Options = {}) {
  letGo?.();
  let gliding = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let goal = aim(target, block);
  let tries = 0;
  let frame = 0;
  let timer = 0;
  let last = window.scrollY;
  let moved = performance.now();
  /** Where the page and the target were when it came to rest. */
  let rest = { scroll: 0, spot: 0 };

  const go = (behavior: ScrollBehavior) => window.scrollTo({ top: goal, behavior });
  const spot = () => target.getBoundingClientRect().top + window.scrollY;
  const settle = () => {
    go("instant");
    rest = { scroll: window.scrollY, spot: spot() };
  };

  /** While it glides: aims again when the target has moved, and notices when the glide is over. */
  const follow = (now: number) => {
    frame = requestAnimationFrame(follow);
    if (window.scrollY !== last) {
      last = window.scrollY;
      moved = now;
    }
    const next = aim(target, block);
    const ended = now - moved > STILL_MS;
    const missed = ended && Math.abs(next - window.scrollY) > NEAR;
    if (Math.abs(next - goal) > NEAR || (missed && tries++ < 3)) {
      goal = next;
      moved = now;
      go("smooth");
    } else if (ended) {
      cancelAnimationFrame(frame);
      gliding = false;
      goal = next;
      settle();
      wait();
    }
  };

  /** At rest: puts the target back when the page above it has changed. */
  const check = () => {
    if (gliding) return;
    const scrolled = window.scrollY - rest.scroll;
    // Moved without the page having changed as much: that was the visitor, on the scrollbar for example.
    if (Math.abs(scrolled) > NEAR && Math.abs(scrolled - (spot() - rest.spot)) > NEAR) return stop();
    goal = aim(target, block);
    if (Math.abs(goal - window.scrollY) > 1) settle();
  };
  const watcher = new ResizeObserver(() => {
    check();
    // Some browsers move the page themselves right after such a change.
    if (!gliding) frame = requestAnimationFrame(check);
  });

  const wait = () => {
    if (document.readyState !== "complete") window.addEventListener("load", wait, { once: true });
    else timer = window.setTimeout(stop, keep);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    watcher.disconnect();
    window.removeEventListener("load", wait);
    for (const name of HANDS) window.removeEventListener(name, takeOver, true);
    if (letGo === stop) letGo = null;
  };

  const takeOver = (event: Event) => {
    // Chrome would finish the glide first and only then listen to the wheel.
    if (gliding && event.type === "wheel") window.scrollTo({ top: window.scrollY, behavior: "instant" });
    stop();
  };

  letGo = stop;
  for (const name of HANDS) window.addEventListener(name, takeOver, { capture: true, passive: true });
  if (gliding) {
    go("smooth");
    frame = requestAnimationFrame(follow);
  } else {
    settle();
    wait();
  }
  watcher.observe(document.body);
}

/** The section a click is about to open on another page, or on this page in the other language. */
let expected = "";
export function expectLanding(id: string) {
  expected = id;
}

/** True for the page the visitor opened with an address, false for every page they went on to. */
let opening = true;

/** A page has arrived: if a section of it was asked for, goes there and stays there while the rest loads. */
export function arrive() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const asked = opening ? opened() : expected === id;
  opening = false;
  expected = "";
  const target = id && asked ? document.getElementById(id) : null;
  // The room behind the arch has a landing of its own, at the end of the walk (see Gate).
  if (!target || target.closest(".gate")) return;
  landAt(target, { keep: 4000 });
}

/** A new visit that still stands where the browser put it. On a reload or on the way back, the browser restores the old place instead. */
function opened(): boolean {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return (!visit || visit.type === "navigate") && !window.adfaMoved;
}

declare global {
  interface Window {
    /** Set by the script in the document head when the visitor moves the page before it is ready. */
    adfaMoved?: boolean;
  }
}
