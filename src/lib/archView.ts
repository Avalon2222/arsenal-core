import { ARCH_OUTER, TALL, WIDE } from "./arch.ts";
import type { ArchBuild } from "./arch.ts";

/** Where the picture behind the arch goes, in units of the drawing. Gate.tsx and archPaint.ts share it, so both draw the same arch. */

type Box = { x: number; y: number; width: number; height: number };

export const SHOT_ASPECT = 16 / 10;
export const NIGHT = "#070a12";

/** Where a screenshot goes so that it covers a box, with its interesting part (`focus`) kept inside. */
export function cover(box: Box, focus: number): Box {
  if (box.width / box.height < SHOT_ASPECT) {
    const width = box.height * SHOT_ASPECT;
    return { x: box.x - (width - box.width) * focus, y: box.y, width, height: box.height };
  }
  const height = box.width / SHOT_ASPECT;
  return { x: box.x, y: box.y - (height - box.height) / 2, width: box.width, height };
}

const passageBox = ({ inner, legs }: ArchBuild): Box => ({ x: -inner, y: -inner, width: inner * 2, height: inner + legs + 18 });
export const PASSAGE_BOX = passageBox(WIDE);
export const TALL_BOX = passageBox(TALL);
/**
 * On a phone one screenshot serves the opening at rest and the tall passage of the walk. It is laid
 * out to cover the passage and drawn smaller while only the half circle shows, where it fits whole;
 * it grows back as the legs come down. This is that smaller scale.
 */
export const TALL_REST = TALL_BOX.width / (TALL_BOX.height * SHOT_ASPECT);

/**
 * What keeps the legs and the passage of a phone out of sight until the walk begins: a sheet in the
 * colour of the page with a soft upper edge, which is lowered from the springline to the ground.
 */
export const CURTAIN = { x: -ARCH_OUTER - 4, y: 0, width: ARCH_OUTER * 2 + 8, height: TALL.legs + 40, edge: 420 };

/** The screenshot in the tall passage, and the x it is scaled around so that at rest it fills the half circle. */
export function tallShot(focus: number) {
  const box = cover(TALL_BOX, focus);
  return { box, pan: (TALL_BOX.x - box.x * TALL_REST) / (1 - TALL_REST) };
}

/** How far the walk through the arch has come at a scroll position `p` between 0 and 1. */
export type Walk = {
  /** How much the arch has grown. */
  zoom: number;
  /** How far it came down from its resting place on a phone: 0 to 1. */
  lowered: number;
  /** The legs on a phone: 0 is up, 1 is down. */
  legs: number;
  /** How bright the picture behind the arch is. */
  light: number;
  /** How much of the arch is left, before it makes way for the room. */
  arch: number;
  /** The words inside the arch. */
  words: number;
  /** The room behind it. */
  room: number;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const span = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);

/** The choreography of the walk, for an arch that ends `endScale` times its size. */
export function walkAt(p: number, upright: boolean, endScale: number): Walk {
  // On a phone the legs come down first, so the walk itself starts and ends a little later.
  const way = upright ? span(p, 0.05, 0.82) : span(p, 0.02, 0.84);
  return {
    zoom: 1 / (1 - (1 - 1 / endScale) * way),
    lowered: ease(span(p, 0.02, 0.42)),
    legs: ease(span(p, 0.08, 0.32)),
    light: ease(upright ? span(p, 0.26, 0.6) : span(p, 0.03, 0.5)),
    arch: 1 - ease(upright ? span(p, 0.58, 0.82) : span(p, 0.44, 0.7)),
    words: 1 - ease(span(p, 0, upright ? 0.13 : 0.24)),
    room: ease(upright ? span(p, 0.72, 0.98) : span(p, 0.6, 0.92)),
  };
}

/** How fast the scene catches up with the page, and the least time the whole walk takes however hard somebody scrolls. */
const FOLLOW_MS = 85;
const WALK_LEAST_MS = 620;
/** A frame that comes very late still moves the scene no further than this much time would. */
const FRAME_MOST_MS = 50;

/**
 * Where the scene stands one frame later. The wheel of a mouse moves the page in jumps of 100 pixels, and a
 * slow device shows few frames: followed to the letter, the walk would be a handful of still pictures. So the
 * scene glides after the page, and passes through every part of the walk. `beyond` says how far the page has
 * already gone past the end, in screens; then there is less time to lose.
 */
export function follow(p: number, target: number, passed: number, beyond = 0): number {
  const time = Math.min(FRAME_MOST_MS, Math.max(0, passed));
  const left = target - p;
  const most = (time / WALK_LEAST_MS) * (1 + 6 * Math.max(0, beyond));
  const by = left * (1 - Math.exp(-time / FOLLOW_MS));
  const next = p + Math.sign(by) * Math.min(Math.abs(by), most);
  return Math.abs(target - next) < 0.0006 ? target : next;
}
