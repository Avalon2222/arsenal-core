/**
 * The geometry of the arch on the home page.
 *
 * The brand mark is a keystone, the top stone that locks an arch. Here the arch is drawn in full:
 * the mark itself sits at the top, scaled up, and the stones on both sides each carry one demo.
 * Everything is in one coordinate system: the centre of the arch is (0, 0), y grows downwards and
 * the springline (where the curve ends and the legs begin) is y = 0.
 */

/** Outer and inner radius of the ring of stones. */
export const ARCH_OUTER = 1000;
export const ARCH_INNER = 720;

/** The keystone runs a little past the ring on both sides, the way a real one does. */
const KEY_TOP = 1040;
const KEY_BOTTOM = 690;

/** The mark in its own 64 × 64 box (see lib/keystone.ts): corners of the stone, top and bottom. */
const MARK = { top: 13.82, bottom: 51.99, halfTop: 17.59, halfBottom: 9.61, centre: 32 };

/** How much the mark is enlarged, and where its box lands, so that it fills the keystone slot. */
export const KEY_SCALE = (KEY_TOP - KEY_BOTTOM) / (MARK.bottom - MARK.top);
export const KEY_TRANSFORM = `translate(${round(-MARK.centre * KEY_SCALE)} ${round(-KEY_TOP - MARK.top * KEY_SCALE)}) scale(${round(KEY_SCALE, 4)})`;

/** Width of the joints between stones. */
const JOINT = 9;

/** How far below the springline the legs run. */
export const LEG_DEPTH = 600;

export const ARCH_BOX = { x: -1060, y: -1082, width: 2120, height: 1082 + LEG_DEPTH + 18 };

export type ArchStone = {
  /** Outline of the stone. */
  d: string;
  /** The smallest upright rectangle around it, for the photo. */
  box: { x: number; y: number; width: number; height: number };
  /** Centre of the stone, as a fraction of ARCH_BOX, for a label laid over the drawing. */
  at: { x: number; y: number };
  /** The direction away from the centre of the arch: a chosen stone moves out along it. */
  out: { x: number; y: number };
  side: "left" | "right";
};

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** A point on a circle around the centre: 0° is straight up, positive angles turn to the right. */
function polar(radius: number, degrees: number): [number, number] {
  const angle = (degrees * Math.PI) / 180;
  return [radius * Math.sin(angle), -radius * Math.cos(angle)];
}

const point = ([x, y]: [number, number]) => `${round(x)} ${round(y)}`;

/**
 * Where the first stone on the right begins: on a line parallel to the side of the keystone, one
 * joint away from it. The mark's sides are not radii of this arch, so the neighbouring stones follow
 * the mark instead of the other way round.
 */
function besideKeystone(radius: number): number {
  const top: [number, number] = [MARK.halfTop * KEY_SCALE, -KEY_TOP];
  const bottom: [number, number] = [MARK.halfBottom * KEY_SCALE, -KEY_BOTTOM];
  const along = [bottom[0] - top[0], bottom[1] - top[1]];
  const length = Math.hypot(along[0]!, along[1]!);
  // The normal that points to the right of the side, away from the keystone.
  const normal = [along[1]! / length, -along[0]! / length];
  const origin = [top[0] + normal[0]! * JOINT, top[1] + normal[1]! * JOINT];
  // Solve |origin + t * along| = radius for the crossing that lies on the ring.
  const a = along[0]! ** 2 + along[1]! ** 2;
  const b = 2 * (origin[0]! * along[0]! + origin[1]! * along[1]!);
  const c = origin[0]! ** 2 + origin[1]! ** 2 - radius ** 2;
  const root = Math.sqrt(b * b - 4 * a * c);
  const candidates = [(-b + root) / (2 * a), (-b - root) / (2 * a)].map((t) => [origin[0]! + t * along[0]!, origin[1]! + t * along[1]!] as [number, number]);
  const hit = candidates.find(([, y]) => y < 0) ?? candidates[0]!;
  return (Math.atan2(hit[0], -hit[1]) * 180) / Math.PI;
}

/**
 * The stones of one arch, in reading order: up the left leg to the keystone, then down the right.
 * `perSide` stones share each half between the keystone and the springline.
 */
export function archStones(perSide: number): ArchStone[] {
  const startOuter = besideKeystone(ARCH_OUTER);
  const startInner = besideKeystone(ARCH_INNER);
  const middle = (ARCH_OUTER + ARCH_INNER) / 2;
  const jointAngle = (JOINT / middle) * (180 / Math.PI);
  const start = (startOuter + startInner) / 2;
  const span = (90 - start - jointAngle * (perSide - 1)) / perSide;

  /** One stone on the right half, or its mirror image on the left. */
  const stone = (index: number, side: "left" | "right"): ArchStone => {
    const flip = side === "left" ? -1 : 1;
    const from = start + index * (span + jointAngle);
    const to = index === perSide - 1 ? 90 : from + span;
    const fromOuter = index === 0 ? startOuter : from;
    const fromInner = index === 0 ? startInner : from;
    const corners = [polar(ARCH_OUTER, fromOuter), polar(ARCH_OUTER, to), polar(ARCH_INNER, to), polar(ARCH_INNER, fromInner)].map(([x, y]) => [x * flip, y] as [number, number]);
    // Outer edge away from the keystone, back along the inner edge: clockwise on the right, the other way in the mirror.
    const [outward, inward] = side === "right" ? [1, 0] : [0, 1];
    const d = `M${point(corners[0]!)}A${ARCH_OUTER} ${ARCH_OUTER} 0 0 ${outward} ${point(corners[1]!)}L${point(corners[2]!)}A${ARCH_INNER} ${ARCH_INNER} 0 0 ${inward} ${point(corners[3]!)}Z`;
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    const mid = (from + to) / 2;
    // A label sits towards the outer edge, clear of the middle of the photo.
    const [cx, cy] = polar(ARCH_INNER + (ARCH_OUTER - ARCH_INNER) * 0.6, mid);
    const [ox, oy] = polar(1, mid);
    return {
      d,
      box: { x: round(Math.min(...xs)), y: round(Math.min(...ys)), width: round(Math.max(...xs) - Math.min(...xs)), height: round(Math.max(...ys) - Math.min(...ys)) },
      at: { x: round((cx * flip - ARCH_BOX.x) / ARCH_BOX.width, 4), y: round((cy - ARCH_BOX.y) / ARCH_BOX.height, 4) },
      out: { x: round(ox * flip, 3), y: round(oy, 3) },
      side,
    };
  };

  const order = Array.from({ length: perSide }, (_, index) => index);
  const right = order.map((index) => stone(index, "right"));
  const left = order.map((index) => stone(index, "left"));
  return [...left.reverse(), ...right];
}

/** The plain blocks of the two legs, from the springline down. */
export function archLegs(blocks = 3, depth = LEG_DEPTH): { x: number; y: number; width: number; height: number }[] {
  const height = (depth - JOINT * blocks) / blocks;
  const out: { x: number; y: number; width: number; height: number }[] = [];
  for (const x of [-ARCH_OUTER, ARCH_INNER]) {
    for (let index = 0; index < blocks; index++) {
      out.push({ x, y: round(JOINT + index * (height + JOINT)), width: ARCH_OUTER - ARCH_INNER, height: round(height) });
    }
  }
  return out;
}

/**
 * On an upright screen the arch rests as a fan above the headline, without legs. They come down when
 * the walk begins, and then reach far enough for the passage to be as tall as a phone.
 */
export const LEG_DEPTH_TALL = 1500;

const passage = (depth: number) => `M${-ARCH_INNER} ${depth + 18}V0A${ARCH_INNER} ${ARCH_INNER} 0 0 1 ${ARCH_INNER} 0V${depth + 18}Z`;

/** The opening under the arch: the half circle alone, or with the passage between the legs. */
export const ARCH_OPENING = `M${-ARCH_INNER} 0A${ARCH_INNER} ${ARCH_INNER} 0 0 1 ${ARCH_INNER} 0Z`;
export const ARCH_PASSAGE = passage(LEG_DEPTH);
export const ARCH_PASSAGE_TALL = passage(LEG_DEPTH_TALL);
