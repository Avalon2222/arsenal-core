/**
 * The geometry of the arch on the home page.
 *
 * The brand mark is a keystone, the top stone that locks an arch. Here the arch is drawn in full:
 * the mark itself sits at the top, scaled up, and the stones that turn behind it each carry one demo.
 * Everything is in one coordinate system: the centre of the arch is (0, 0), y grows downwards and
 * the springline (where the curve ends and the legs begin) is y = 0.
 */

/** Outer radius of the ring of stones. */
export const ARCH_OUTER = 1000;

/**
 * The arch comes in two builds. On a wide screen the ring is slender and leaves room for the headline
 * inside it. On a phone the ring is much deeper and has fewer, larger stones, so a demo can be
 * recognised and hit with a thumb.
 */
export type ArchBuild = {
  /** Inner radius of the ring. */
  inner: number;
  /** The angle from one stone to the next; half a circle holds a whole number of them. */
  pitch: number;
  /** The keystone runs a little past the ring on both sides, the way a real one does. */
  key: { top: number; bottom: number };
  /** How far below the springline the legs run. */
  legs: number;
};

export const WIDE: ArchBuild = { inner: 720, pitch: 20, key: { top: 1040, bottom: 690 }, legs: 600 };
/**
 * On an upright screen the arch rests as a fan above the headline, without legs. They come down when
 * the walk begins, and then reach far enough for the passage to be as tall as a phone.
 */
export const TALL: ArchBuild = { inner: 560, pitch: 30, key: { top: 1050, bottom: 520 }, legs: 1500 };

export const ARCH_BOX = { x: -1060, y: -1082, width: 2120, height: 1082 + WIDE.legs + 18 };

/** Width of the joints between stones. */
const JOINT = 9;

/** The mark in its own 64 × 64 box (see lib/keystone.ts): top and bottom of the stone, and its axis. */
const MARK = { top: 13.82, bottom: 51.99, centre: 32 };

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** How much the mark is enlarged so that it fills the keystone slot. */
export function keyScale({ key }: ArchBuild): number {
  return (key.top - key.bottom) / (MARK.bottom - MARK.top);
}

/** The SVG transform that puts the mark into its slot. */
export function keyTransform(build: ArchBuild): string {
  const scale = keyScale(build);
  return `translate(${round(-MARK.centre * scale)} ${round(-build.key.top - MARK.top * scale)}) scale(${round(scale, 4)})`;
}

/** A point on a circle around the centre: 0° is straight up, positive angles turn to the right. */
function polar(radius: number, degrees: number): [number, number] {
  const angle = (degrees * Math.PI) / 180;
  return [radius * Math.sin(angle), -radius * Math.cos(angle)];
}

const point = ([x, y]: [number, number]) => `${round(x)} ${round(y)}`;

export type WheelStone = {
  /** The smallest rectangle around the stone when it stands at the top of the arch. */
  box: { x: number; y: number; width: number; height: number };
  /** Its outline, inside a box of that size. */
  d: string;
  /** The same outline as a CSS clip, in percentages of the box, so it scales with the arch. */
  clip: string;
  /** The square around the middle of the stone that covers it at every angle: its picture stays upright while the stone turns. */
  face: { x: number; y: number; size: number };
};

/** The one shape all stones of the ring share. */
export function wheelStone({ inner, pitch }: ArchBuild): WheelStone {
  // The joint is equally wide from the inner to the outer edge, so its angle differs between the two.
  const half = (radius: number) => pitch / 2 - (Math.asin(JOINT / 2 / radius) * 180) / Math.PI;
  const outerHalf = half(ARCH_OUTER);
  const innerHalf = half(inner);
  const right = polar(ARCH_OUTER, outerHalf)[0];
  const bottom = polar(inner, innerHalf)[1];
  const box = { x: -right, y: -ARCH_OUTER, width: right * 2, height: bottom + ARCH_OUTER };
  const local = ([x, y]: [number, number]) => [x - box.x, y - box.y] as [number, number];
  const corner = (radius: number, angle: number) => point(local(polar(radius, angle)));
  const d = `M${corner(ARCH_OUTER, -outerHalf)}A${ARCH_OUTER} ${ARCH_OUTER} 0 0 1 ${corner(ARCH_OUTER, outerHalf)}L${corner(inner, innerHalf)}A${inner} ${inner} 0 0 0 ${corner(inner, -innerHalf)}Z`;
  const steps = 16;
  const arc = (radius: number, from: number, to: number) => Array.from({ length: steps + 1 }, (_, index) => local(polar(radius, from + ((to - from) * index) / steps)));
  const outline = [...arc(ARCH_OUTER, -outerHalf, outerHalf), ...arc(inner, innerHalf, -innerHalf)];
  const clip = `polygon(${outline.map(([x, y]) => `${round((x / box.width) * 100, 3)}% ${round((y / box.height) * 100, 3)}%`).join(", ")})`;
  const middle = -(ARCH_OUTER + inner) / 2;
  const reach = Math.max(...[polar(ARCH_OUTER, outerHalf), polar(inner, innerHalf)].map(([x, y]) => Math.hypot(x, y - middle))) + 3;
  return {
    box: { x: round(box.x), y: round(box.y), width: round(box.width), height: round(box.height) },
    d,
    clip,
    face: { x: round(-reach - box.x), y: round(middle - reach - box.y), size: round(reach * 2) },
  };
}

/**
 * The stones form a wheel around the centre of the arch. One place is always at the top, behind the
 * keystone, which does not turn. There are two stones more than half a circle needs: they wait out of
 * sight below the springline, so one is ready to come up on the right while another goes down on the left.
 */
export const wheelStones = ({ pitch }: ArchBuild) => 180 / pitch + 2;

/** The place at the top of the arch when the wheel has not turned yet; place 0 is the foot on the left. */
export const wheelTop = ({ pitch }: ArchBuild) => Math.floor(90 / pitch);

/** Where a place stands, in degrees from the top, after the wheel has turned by `turn` places against the clock. */
export function wheelAngle(build: ArchBuild, place: number, turn = 0): number {
  return (place - wheelTop(build) - turn) * build.pitch;
}

/** The place a stone holds. Each time it has gone all the way down on the left it starts again on the right, one round further. */
export function wheelPlace(build: ArchBuild, stone: number, turn: number): number {
  const stones = wheelStones(build);
  const lowest = Math.floor(wheelTop(build) + turn - stones / 2) + 1;
  return lowest + ((((stone - lowest) % stones) + stones) % stones);
}

/** How far a stone is on its way round, in places: 0 where it comes up on the right, and never below that, however far the wheel was turned back. */
export function wheelPhase(build: ArchBuild, stone: number, turn: number): number {
  const stones = wheelStones(build);
  return (((wheelTop(build) + stones / 2 - stone + turn) % stones) + stones) % stones;
}

type Point = { x: number; y: number };

/** How many places a hand turns the wheel when it moves from one point to the next. Both count from the centre of the wheel, in units of the drawing. */
export function wheelPull({ inner, pitch }: ArchBuild, from: Point, to: Point): number {
  const angle = ({ x, y }: Point) => (Math.atan2(x, -y) * 180) / Math.PI;
  let by = angle(to) - angle(from);
  if (by > 180) by -= 360;
  if (by < -180) by += 360;
  // A stone stays under the hand, also when that strays from the ring. Only near the centre, where a small move is a large angle, it counts for less.
  return (-by * Math.min(1, Math.hypot(to.x, to.y) / (inner / 2))) / pitch;
}

/** The plain blocks of the two legs, from the springline down. */
export function archLegs({ inner, legs: depth }: ArchBuild, blocks: number): { x: number; y: number; width: number; height: number }[] {
  const height = (depth - JOINT * blocks) / blocks;
  const out: { x: number; y: number; width: number; height: number }[] = [];
  for (const x of [-ARCH_OUTER, inner]) {
    for (let index = 0; index < blocks; index++) {
      out.push({ x, y: round(JOINT + index * (height + JOINT)), width: ARCH_OUTER - inner, height: round(height) });
    }
  }
  return out;
}

/** The opening under the arch: the half circle alone. */
export const archOpening = ({ inner }: ArchBuild) => `M${-inner} 0A${inner} ${inner} 0 0 1 ${inner} 0Z`;
/** The opening with the passage between the legs. */
export const archPassage = ({ inner, legs }: ArchBuild) => `M${-inner} ${legs + 18}V0A${inner} ${inner} 0 0 1 ${inner} 0V${legs + 18}Z`;
