import { Pace } from "@/scene/pace";
import { noteQuality } from "@/scene/slow";
import { ARCH_BOX, ARCH_OUTER, TALL, WIDE, archLegs, archOpening, archPassage, keyTransform, wheelAngle, wheelPlace, wheelStone, wheelStones } from "./arch";
import type { ArchBuild } from "./arch";
import { CURTAIN, NIGHT, PASSAGE_BOX, TALL_BOX, TALL_REST, cover, tallShot } from "./archView";
import type { Walk } from "./archView";
import type { GateDemo } from "./gateDemos";
import { GOLD_STOPS, KEYSTONE_A_PATH, KEYSTONE_PATH } from "./keystone";

/** Read by the painter in every frame: where the wheel of ArchWheel.tsx stands. */
export type WheelClock = {
  build: () => ArchBuild;
  /** Places turned since the page opened. */
  turn: () => number;
  /** Somebody has turned it by hand: from then on every demo may come up at any moment. */
  handled: () => boolean;
};

/** Where the arch stands on the stage, in CSS pixels. */
export type ArchPlace = {
  width: number;
  height: number;
  left: number;
  top: number;
  arch: number;
  origin: { x: number; y: number };
  /** How far it comes down for the walk on a phone. */
  lift: number;
  /** The box that carries the light at the top of the page, seen from the stage. */
  sky: { top: number; height: number };
};

type Copy = { bitmap: CanvasImageSource; width: number; height: number; patterns: WeakMap<CanvasRenderingContext2D, CanvasPattern> };
/** The same picture in several sizes, the largest first: taking the fitting one is sharper and far cheaper than shrinking in every frame. */
type Picture = { bright: Copy[]; dim: Copy[] };
/** The lit part of the ground, as parts of the width and the height of the sheet. */
type Sky = { bitmap: CanvasImageSource; x: number; width: number; height: number };
type Tag = { plain: CanvasImageSource; gold: CanvasImageSource; width: number; height: number };

const STONE_FILL = "#0b101c";
const GOLD = "#f2c66d";
/** No screen gets more pixels than this; above it the eye gains nothing and a laptop with a large screen loses a lot. */
const MOST_PIXELS = 6_000_000;
/** What moves needs no more device pixels than this for each CSS pixel; phones have up to 3 or 4. */
const MOVING_DENSITY = 2;
/** How much of the colour of the page lies over a stone that is not the chosen one. */
const DIM = 0.44;
/** After this pause a drawing that was made with fewer pixels is made again with all of them. */
const SHARPEN_MS = 180;
/** How far out a chosen stone moves, as in gate.css. */
const LIFT = { wide: 18, tall: 22 };
const TIMES = { lift: 450, dim: 400, tag: 350, names: 300, photo: 700 };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** A CSS timing curve. */
function curve(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, s: number) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
  return (time: number) => {
    if (time <= 0) return 0;
    if (time >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let round = 0; round < 18; round++) {
      const s = (low + high) / 2;
      if (at(x1, x2, s) < time) low = s;
      else high = s;
    }
    return at(y1, y2, (low + high) / 2);
  };
}
const EASE = curve(0.25, 0.1, 0.25, 1);
const EASE_OUT = curve(0.2, 0.8, 0.2, 1);

const drawing = (build: ArchBuild, legs: number) => {
  const stone = wheelStone(build);
  return {
    stone,
    outline: new Path2D(stone.d),
    /** The rough size of a stone, to leave out those that are off the screen. */
    reach: Math.hypot(stone.box.width, stone.box.height) / 2,
    passage: new Path2D(archPassage(build)),
    opening: new Path2D(archOpening(build)),
    legs: archLegs(build, legs),
    key: new DOMMatrix(
      // SVG writes its transforms without units and separated by spaces; DOMMatrix wants them the CSS way.
      keyTransform(build).replace(/translate\((\S+) (\S+)\)/, "translate($1px, $2px)"),
    ),
  };
};

/** An image of its own for a picture, decoded and ready: drawing it costs the page nothing any more. */
function bake(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void): CanvasImageSource {
  if (typeof OffscreenCanvas === "function") {
    const sheet = new OffscreenCanvas(width, height);
    const context = sheet.getContext("2d");
    if (context) {
      draw(context as unknown as CanvasRenderingContext2D);
      return sheet.transferToImageBitmap();
    }
  }
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  draw(sheet.getContext("2d")!);
  return sheet;
}

async function decoded(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  // Decoding happens beside the page, not in the middle of a frame.
  await image.decode();
  return image;
}

/** The file the browser takes for this srcset. Asked for by its own name, a picture has the size of its pixels in every browser. */
async function fileOf(source: { src: string; srcset?: string; sizes?: string }): Promise<string> {
  if (!source.srcset) return source.src;
  const image = new Image();
  image.decoding = "async";
  image.sizes = source.sizes ?? "";
  image.srcset = source.srcset;
  image.src = source.src;
  await image.decode();
  return image.currentSrc || source.src;
}

async function picture(source: { src: string; srcset?: string; sizes?: string }, crop?: (width: number, height: number) => { x: number; y: number; width: number; height: number }, dimmed = false): Promise<Picture> {
  const image = await decoded(await fileOf(source));
  const full = { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight };
  const from = crop ? crop(full.width, full.height) : full;
  const copies = (shade: number): Copy[] => {
    const list: Copy[] = [];
    let last: { source: CanvasImageSource; x: number; y: number; width: number; height: number } = { source: image, ...from };
    for (let width = Math.round(from.width), height = Math.round(from.height); list.length === 0 || (list.length < 3 && height >= 90); width = Math.round(width / 2), height = Math.round(height / 2)) {
      const before = last;
      const bitmap = bake(Math.max(1, width), Math.max(1, height), (context) => {
        context.imageSmoothingQuality = "high";
        context.drawImage(before.source, before.x, before.y, before.width, before.height, 0, 0, width, height);
        if (shade && before.source === image) {
          context.globalAlpha = shade;
          context.fillStyle = NIGHT;
          context.fillRect(0, 0, width, height);
        }
      });
      list.push({ bitmap, width, height, patterns: new WeakMap() });
      last = { source: bitmap, x: 0, y: 0, width, height };
    }
    return list;
  };
  return { bright: copies(0), dim: dimmed ? copies(DIM) : [] };
}

/** The smallest copy that still has enough pixels for `size` of them. */
const fitting = (copies: Copy[], size: number) => copies.reduce((best, copy) => (copy.height >= size * 0.92 ? copy : best), copies[0]!);

/**
 * Draws the arch of the home page on a canvas: the picture behind it, the stones, the legs and the mark.
 *
 * As separate elements the same arch is beautiful and ruinous. Every stone is cut out of a turning picture,
 * which costs the graphics chip a picture of its own plus a mask for each; grown to the size of the screen
 * they add up to dozens of full screens in every frame. Here each pixel is drawn about twice. The
 * elements stay where they were, unseen: they are what a cursor, a finger, the keyboard and a screen reader meet.
 *
 * The sheet is opaque and carries the colour of the page itself, so the browser has nothing to draw beneath it.
 * At rest only the stones move: what stands still is drawn once, and the ring turns on a smaller sheet of its own.
 * A device that still cannot keep up gets fewer pixels while things move, and all of them as soon as they stop.
 */
export class ArchPainter {
  private sheet: CanvasRenderingContext2D;
  /** Lies on the sheet at rest, where it is the only thing that changes. */
  private ring: CanvasRenderingContext2D;
  /** The part of the stage the ring covers, in CSS pixels. */
  private area = { x: 0, y: 0, width: 1, height: 1 };
  private place: ArchPlace | null = null;
  private upright = false;
  private readonly shapes = { wide: drawing(WIDE, 3), tall: drawing(TALL, 7) };
  private readonly mark = new Path2D(KEYSTONE_PATH);
  private readonly letter = new Path2D(KEYSTONE_A_PATH);

  private stones = new Map<string, Picture | null>();
  private photos = new Map<string, Picture | null>();
  private tags = new Map<string, Tag>();
  private veil: Copy;
  /** The colour of the page with the light at its top. */
  private sky: Sky | null = null;

  private stamp: { key: string; bitmap: CanvasImageSource } | null = null;

  private chosen: string;
  /** How far each demo is on its way to being the chosen one, in milliseconds since it was not. */
  private on = new Map<string, number>();
  private photo: { now: string; before: string | null; since: number } | null = null;
  private names = 1;
  private glow: { element: Element; done: boolean };

  private rest = new Pace((quality) => this.judge("rest", quality), 0.64);
  private walk = new Pace((quality) => this.judge("walk", quality));
  private last = 0;
  /** What is on the sheet now, and when it last moved. */
  private drew = { scene: "", stones: "", at: 0, mode: "", busy: false, sharp: true };
  private failed = false;
  private disposed = false;

  constructor(
    private sheets: { back: HTMLCanvasElement; ring: HTMLCanvasElement },
    private options: { belt: GateDemo[]; focus: Record<string, number>; chosen: string; clock: WheelClock; sizes: string; arch: HTMLElement },
  ) {
    const sheet = sheets.back.getContext("2d", { alpha: false });
    const ring = sheets.ring.getContext("2d", { alpha: false });
    if (!sheet || !ring || !sheet.createPattern) throw new Error("no canvas");
    this.sheet = sheet;
    this.ring = ring;
    this.chosen = options.chosen;
    this.on.set(options.chosen, TIMES.lift);
    this.glow = { element: options.arch, done: false };
    this.veil = this.makeVeil();
    for (const one of [sheets.back, sheets.ring]) one.addEventListener("contextrestored", this.renew);
  }

  /** Everything that is on the screen when the page opens. */
  async load(upright: boolean): Promise<void> {
    this.upright = upright;
    await Promise.all([document.fonts?.ready, this.fetchPhoto(this.chosen), ...this.due().map((slug) => this.fetchStone(slug))]);
  }

  layout(place: ArchPlace, upright: boolean) {
    this.place = place;
    if (upright !== this.upright) {
      this.upright = upright;
      void this.fetchPhoto(this.chosen);
    }
    this.tags.clear();
    this.sky = this.makeSky();
    const { back, ring } = this.sheets;
    const unit = place.arch / ARCH_BOX.width;
    const ratio = this.density();
    // On whole pixels of the screen, so that it meets the sheet below exactly.
    const edge = (value: number, most: number) => Math.min(most, Math.max(0, Math.floor(value * ratio) / ratio));
    const middle = place.left - ARCH_BOX.x * unit;
    const reach = (ARCH_OUTER + LIFT.tall + 10) * unit;
    const x = edge(middle - reach, place.width);
    const y = edge(place.top - 40 * unit, place.height);
    this.area = { x, y, width: edge(middle + reach + 1, place.width) - x, height: edge(place.top + (8 - ARCH_BOX.y) * unit + 1, place.height) - y };
    for (const [canvas, box] of [
      [back, { x: 0, y: 0, width: place.width, height: place.height }],
      [ring, this.area],
    ] as const) {
      canvas.style.left = `${box.x}px`;
      canvas.style.top = `${box.y}px`;
      canvas.style.width = `${box.width}px`;
      canvas.style.height = `${box.height}px`;
    }
    this.forget();
  }

  /** Another demo behind the arch. */
  choose(slug: string) {
    if (slug === this.chosen) return;
    this.chosen = slug;
    if (!this.on.has(slug)) this.on.set(slug, 0);
    void this.fetchPhoto(slug);
  }

  /** The graphics chip has started over, and every picture that was with it is gone. */
  private renew = () => {
    this.stones.clear();
    this.photos.clear();
    this.tags.clear();
    this.stamp = null;
    this.veil = this.makeVeil();
    if (this.place) this.sky = this.makeSky();
    void this.fetchPhoto(this.chosen);
    this.forget();
  };

  private judge(scene: string, quality: number): boolean {
    noteQuality(scene, quality);
    return this.forget();
  }

  private forget = () => {
    this.drew.scene = "";
    return true;
  };

  dispose() {
    this.disposed = true;
    for (const sheet of [this.sheets.back, this.sheets.ring]) {
      sheet.removeEventListener("contextrestored", this.renew);
      // Gives the memory back at once.
      sheet.width = 0;
      sheet.height = 0;
    }
    for (const kept of [...this.stones.values(), ...this.photos.values()])
      for (const { bitmap } of kept ? [...kept.bright, ...kept.dim] : []) if ("close" in bitmap) bitmap.close();
  }

  /* ---------- pictures ---------- */

  private demoAt(place: number): GateDemo {
    const { belt } = this.options;
    return belt[((place % belt.length) + belt.length) % belt.length]!;
  }

  /** The demos on the stones and the two that come up next, so a stone never rises empty. */
  private due(): string[] {
    const { clock, belt } = this.options;
    if (clock.handled()) return belt.map((demo) => demo.slug);
    const build = clock.build();
    const turn = clock.turn();
    const places = Array.from({ length: wheelStones(build) }, (_, stone) => wheelPlace(build, stone, turn));
    const highest = Math.max(...places);
    return [...places, highest + 1, highest + 2].map((place) => this.demoAt(place).slug);
  }

  private async fetchStone(slug: string) {
    if (this.stones.has(slug)) return;
    const demo = this.options.belt.find((item) => item.slug === slug);
    if (!demo) return;
    this.stones.set(slug, null);
    try {
      const focus = this.options.focus[slug] ?? 0.5;
      const made = await picture({ src: demo.thumb, srcset: demo.stone, sizes: this.options.sizes }, (width, height) => ({ x: Math.max(0, width - height) * focus, y: 0, width: Math.min(width, height), height }), true);
      if (this.disposed) return;
      this.stones.set(slug, made);
      this.drew.stones = "";
    } catch {
      // Offline, for instance: asked for again when the stone comes round the next time.
      window.setTimeout(() => this.stones.get(slug) === null && this.stones.delete(slug), 4000);
    }
  }

  private photoKey(slug: string, large: boolean) {
    return `${slug}${large ? " large" : ""}`;
  }

  /** The view through the arch. A phone starts with a small copy and gets the large one for the walk. */
  private async fetchPhoto(slug: string, large = !this.upright) {
    const key = this.photoKey(slug, large);
    if (!this.photos.has(key)) {
      const demo = this.options.belt.find((item) => item.slug === slug);
      if (!demo) return;
      this.photos.set(key, null);
      try {
        const made = await picture({ src: large ? demo.wide : demo.thumb });
        if (this.disposed) return;
        this.photos.set(key, made);
      } catch {
        this.photos.delete(key);
        return;
      }
    }
    if (!this.photos.get(key)) return;
    this.forget();
    if (slug === this.chosen && this.photo?.now !== slug) this.photo = { now: slug, before: this.photo?.now ?? null, since: this.photo ? performance.now() : -TIMES.photo };
  }

  private photoOf(slug: string): Picture | null {
    return this.photos.get(this.photoKey(slug, true)) ?? this.photos.get(this.photoKey(slug, false)) ?? null;
  }

  /** The two shadows over the picture that keep the headline readable, as one soft sheet. */
  private makeVeil(): Copy {
    const { x, y, width, height } = PASSAGE_BOX;
    const size = { width: 480, height: Math.round((480 * height) / width) };
    const bitmap = bake(size.width, size.height, (context) => {
      context.scale(size.width / width, size.height / height);
      context.translate(-x, -y);
      const veil = context.createRadialGradient(0, -250, 0, 0, -250, 760);
      veil.addColorStop(0, "rgba(7, 10, 18, 0.94)");
      veil.addColorStop(0.58, "rgba(7, 10, 18, 0.86)");
      veil.addColorStop(1, "rgba(7, 10, 18, 0.34)");
      const floor = context.createLinearGradient(0, -300, 0, 260);
      floor.addColorStop(0, "rgba(7, 10, 18, 0)");
      floor.addColorStop(1, NIGHT);
      for (const fill of [veil, floor]) {
        context.fillStyle = fill;
        context.fillRect(x, y, width, height);
      }
    });
    return { bitmap, ...size, patterns: new WeakMap() };
  }

  /** The ground everything stands on, the same as the background of .gate-stage. Soft enough for half the pixels. */
  private makeSky(): Sky {
    const { width, height, sky } = this.place!;
    // Only this part of the stage is lit; the rest is one plain colour.
    const lit = { x: width * (0.5 - 0.52 * 0.72), y: 0, width: width * 1.04 * 0.72, height: Math.min(height, Math.max(2, sky.top + sky.height * 0.46 * 0.72)) };
    const bitmap = bake(Math.ceil(lit.width / 2), Math.ceil(lit.height / 2), (context) => {
      context.scale(Math.ceil(lit.width / 2) / lit.width, Math.ceil(lit.height / 2) / lit.height);
      context.translate(-lit.x, 0);
      context.fillStyle = NIGHT;
      context.fillRect(lit.x - 1, -1, lit.width + 2, lit.height + 2);
      context.translate(width / 2, sky.top);
      context.scale(width * 0.52, sky.height * 0.46);
      const light = context.createRadialGradient(0, 0, 0, 0, 0, 1);
      light.addColorStop(0, "rgba(242, 198, 109, 0.075)");
      light.addColorStop(0.72, "rgba(242, 198, 109, 0)");
      context.fillStyle = light;
      context.fillRect(-1, -1, 2, 2);
    });
    return { bitmap, x: lit.x / width, width: lit.width / width, height: lit.height / height };
  }

  /** The name on a stone, set the way gate.css sets it. */
  private tagOf(demo: GateDemo, scale: number): Tag | null {
    const key = `${demo.label} ${scale}`;
    const kept = this.tags.get(key);
    if (kept) return kept;
    const model = this.options.arch.querySelector(".stone-tag");
    if (!model) return null;
    const style = getComputedStyle(model);
    const number = (value: string) => parseFloat(value) || 0;
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const spacing = number(style.letterSpacing);
    const padding = { x: number(style.paddingLeft) + number(style.borderLeftWidth), y: number(style.paddingTop) + number(style.borderTopWidth) };
    const most = number(style.maxWidth) || Infinity;
    const leading = number(style.lineHeight);

    const probe = this.sheet;
    probe.save();
    probe.font = font;
    const widthOf = (text: string) => [...text].reduce((sum, letter) => sum + probe.measureText(letter).width + spacing, 0);
    const words = demo.label.toUpperCase().split(/\s+/);
    const wrap = (width: number) => {
      const lines: string[] = [];
      for (const word of words) {
        const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
        if (lines.length && widthOf(longer) <= width + 0.01) lines[lines.length - 1] = longer;
        else lines.push(word);
      }
      return lines;
    };
    const room = most - padding.x * 2;
    let lines = wrap(room);
    const count = lines.length;
    // Lines of about the same length: the narrowest column that needs no extra line.
    for (let width = room; count > 1 && width > 0; width -= 2) {
      const next = wrap(width);
      if (next.length > count || next.some((line) => widthOf(line) > width)) break;
      lines = next;
    }
    const widths = lines.map(widthOf);
    const metrics = probe.measureText("H");
    probe.restore();

    const width = count > 1 ? Math.max(most, Math.max(...widths) + padding.x * 2) : widths[0]! + padding.x * 2;
    const height = count * leading + padding.y * 2;
    const make = (gold: boolean) =>
      bake(Math.ceil(width * scale), Math.ceil(height * scale), (context) => {
        context.scale(scale, scale);
        const pill = (inset: number) => {
          context.beginPath();
          const radius = Math.max(0, Math.min(width, height) / 2 - inset);
          context.moveTo(inset + radius, inset);
          for (const [ax, ay, bx, by] of [
            [width - inset, inset, width - inset, height - inset],
            [width - inset, height - inset, inset, height - inset],
            [inset, height - inset, inset, inset],
            [inset, inset, width - inset, inset],
          ] as const)
            context.arcTo(ax, ay, bx, by, radius);
          context.closePath();
        };
        pill(0);
        context.fillStyle = gold ? GOLD : "rgba(7, 10, 18, 0.78)";
        context.fill();
        if (!gold) {
          pill(0.5);
          context.strokeStyle = "rgba(255, 255, 255, 0.14)";
          context.lineWidth = 1;
          context.stroke();
        }
        context.font = font;
        context.fillStyle = gold ? "#17130a" : "#d3d8e2";
        context.textBaseline = "alphabetic";
        const ascent = metrics.fontBoundingBoxAscent ?? leading * 0.75;
        const descent = metrics.fontBoundingBoxDescent ?? leading * 0.25;
        lines.forEach((line, index) => {
          let x = (width - widths[index]!) / 2;
          const y = padding.y + index * leading + (leading - ascent - descent) / 2 + ascent;
          for (const letter of line) {
            context.fillText(letter, x, y);
            x += context.measureText(letter).width + spacing;
          }
        });
      });
    const tag = { plain: make(false), gold: make(true), width: Math.ceil(width * scale) / scale, height: Math.ceil(height * scale) / scale };
    this.tags.set(key, tag);
    return tag;
  }

  /* ---------- a frame ---------- */

  /** Device pixels for each CSS pixel, before a slow device gives some up. */
  private density(): number {
    const { width, height } = this.place!;
    return Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(MOST_PIXELS / Math.max(1, width * height)));
  }

  /** Gives a canvas its number of pixels. */
  private fit(context: CanvasRenderingContext2D, box: { width: number; height: number }, scale: number): boolean {
    const sheet = context.canvas;
    const columns = Math.max(1, Math.round(box.width * scale));
    const rows = Math.max(1, Math.round(box.height * scale));
    if (sheet.width === columns && sheet.height === rows) return false;
    sheet.width = columns;
    sheet.height = rows;
    context.imageSmoothingQuality = "low";
    return true;
  }

  /** An empty stage. */
  private clean(context: CanvasRenderingContext2D, scale: number) {
    this.fit(context, this.place!, scale);
    // A plain fill over everything tells the browser that it need not keep what was there.
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.fillStyle = NIGHT;
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    this.cover(context, 1);
  }

  /** Lays the ground over what is there, as thin as `opacity` says. */
  private cover(context: CanvasRenderingContext2D, opacity: number) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = opacity;
    const { width, height } = context.canvas;
    const sky = this.sky!;
    // Whole pixels, so that the parts meet without a seam.
    const left = Math.floor(sky.x * width);
    const right = Math.ceil((sky.x + sky.width) * width);
    const low = Math.ceil(sky.height * height);
    if (opacity < 1) {
      context.fillStyle = NIGHT;
      context.fillRect(0, low, width, height - low);
      context.fillRect(0, 0, left, low);
      context.fillRect(right, 0, width - right, low);
    }
    context.drawImage(sky.bitmap, left, 0, right - left, low);
    context.globalAlpha = 1;
  }

  /** Draws what has changed. `walking` is whether the visitor has left the top of the page. */
  paint(time: number, walk: Walk, walking: boolean): boolean {
    const { place, sheets, options } = this;
    if (this.failed) return false;
    if (!place || place.width < 1 || place.height < 1) return true;
    const gap = this.last ? time - this.last : 0;
    const passed = Math.min(100, gap);
    this.last = time;

    const gone = walk.arch <= 0;
    this.show(sheets.back, !gone);
    this.show(sheets.ring, !gone && !walking);
    if (gone) {
      this.drew.busy = false;
      this.last = 0;
      return true;
    }

    // What changes by itself: the chosen stone, the names and the picture behind the arch.
    for (const [slug, at] of this.on) {
      const next = Math.min(TIMES.lift, Math.max(0, at + (slug === this.chosen ? passed : -passed)));
      if (next === 0 && slug !== this.chosen) this.on.delete(slug);
      else this.on.set(slug, next);
    }
    this.names = clamp01(this.names + (walking ? -passed : passed) / TIMES.names);
    for (const slug of this.due()) if (!this.stones.has(slug)) void this.fetchStone(slug);
    if (walking && this.upright) void this.fetchPhoto(this.chosen, true);

    const build = options.clock.build();
    const turn = options.clock.turn();
    const fade = this.photo ? clamp01((time - this.photo.since) / TIMES.photo) : 1;
    if (fade === 1 && this.photo) this.photo.before = null;
    const glow = this.glowing();
    const stones = `${turn.toFixed(4)} ${this.names.toFixed(2)} ${this.chosen} ${[...this.on.values()].map(Math.round).join()}`;
    const scene = `${fade.toFixed(3)} ${this.photo?.now} ${glow.toFixed(2)}`;
    const mode = walking ? "walk" : "rest";
    const pace = walking ? this.walk : this.rest;
    const view = walking ? `${walk.zoom.toFixed(4)} ${walk.lowered.toFixed(3)} ${walk.legs.toFixed(3)} ${walk.light.toFixed(3)} ${walk.arch.toFixed(3)}` : "";
    const still = `${mode} ${scene} ${view}`;
    const moved = still !== this.drew.scene || stones !== this.drew.stones;
    const full = this.density();
    // Sharp again as soon as nothing moves.
    const sharpen = !moved && !this.drew.sharp && time - this.drew.at > SHARPEN_MS;
    if (!moved && !sharpen) {
      this.drew.busy = false;
      return true;
    }
    try {
      // Only frames that follow one another tell how fast this device is.
      if (moved && this.drew.busy && this.drew.mode === mode) pace.frame(gap);
      // A device that is already late at rest need not find out again how slow it is.
      if (walking && this.drew.mode === "rest" && this.rest.quality < 1) this.walk.atMost(this.rest.quality * 0.8);
      const scale = sharpen ? full : Math.min(full, MOVING_DENSITY) * pace.quality;
      const sheet = this.sheet;
      if (walking) {
        this.clean(sheet, scale);
        this.drawBack(sheet, scale, walk, fade, glow);
        this.drawRing(sheet, scale, build, turn, walk);
        if (walk.arch < 1) this.cover(sheet, 1 - walk.arch);
      } else {
        // What stands still is drawn once, with all pixels. The ring lies over it on a smaller sheet.
        if (still !== this.drew.scene) {
          this.clean(sheet, full);
          this.drawBack(sheet, full, walk, fade, glow);
        }
        const ring = this.ring;
        this.fit(ring, this.area, scale);
        const { x, y, width, height } = this.area;
        ring.setTransform(1, 0, 0, 1, 0, 0);
        ring.globalAlpha = 1;
        ring.drawImage(sheet.canvas, x * full, y * full, width * full, height * full, 0, 0, ring.canvas.width, ring.canvas.height);
        this.drawRing(ring, scale, build, turn, walk);
      }
      // A pace that has just changed its mind has asked for everything again.
      this.drew = { scene: still, stones, at: moved ? time : this.drew.at, mode, busy: moved, sharp: scale === full };
    } catch {
      this.failed = true;
      return false;
    }
    return true;
  }

  private show(sheet: HTMLCanvasElement, wanted: boolean) {
    const value = wanted ? "visible" : "hidden";
    if (sheet.style.visibility !== value) sheet.style.visibility = value;
  }

  /** The light behind the keystone comes up with its animation in gate.css. */
  private glowing(): number {
    if (this.glow.done) return 1;
    const value = Number(getComputedStyle(this.glow.element, "::before").opacity);
    if (!(value < 1)) this.glow.done = true;
    return this.glow.done ? 1 : value;
  }

  /** From here on everything is in the units of the drawing, with the centre of the arch at 0, 0. */
  private enter(context: CanvasRenderingContext2D, scale: number, walk: Walk): { x: number; y: number; unit: number } {
    const { left, top, arch, origin, lift } = this.place!;
    const unit = (arch / ARCH_BOX.width) * walk.zoom;
    const x = origin.x + (left - origin.x) * walk.zoom - ARCH_BOX.x * unit;
    const y = origin.y + lift * walk.lowered + (top - origin.y) * walk.zoom - ARCH_BOX.y * unit;
    const from = context === this.ring ? this.area : { x: 0, y: 0 };
    context.setTransform(unit * scale, 0, 0, unit * scale, (x - from.x) * scale, (y - from.y) * scale);
    return { x, y, unit };
  }

  /** Lets a path be filled with a picture that lies on the box. Unlike a cut-out it needs no mask; and repeating it, where nothing is beyond it, is what a graphics chip does by itself. */
  private pattern(context: CanvasRenderingContext2D, source: Copy, box: { x: number; y: number; width: number; height: number }, before?: DOMMatrix): CanvasPattern {
    let pattern = source.patterns.get(context);
    if (!pattern) {
      pattern = context.createPattern(source.bitmap, "repeat")!;
      source.patterns.set(context, pattern);
    }
    const matrix = new DOMMatrix([box.width / source.width, 0, 0, box.height / source.height, box.x, box.y]);
    pattern.setTransform(before ? before.multiply(matrix) : matrix);
    return pattern;
  }

  private drawBack(context: CanvasRenderingContext2D, scale: number, walk: Walk, fade: number, glow: number) {
    const { unit } = this.enter(context, scale, walk);
    const photos = this.photo;
    const eased = EASE(fade);
    /** The picture, or two of them while one takes over from the other. */
    const views = photos ? [...(photos.before ? [{ slug: photos.before, part: 1 - eased }] : []), { slug: photos.now, part: photos.before ? eased : 1 }] : [];
    const show = (opacity: number, paint: (slug: string, view: Copy) => void) => {
      views.forEach(({ slug, part }, index) => {
        const photo = this.photoOf(slug);
        if (!photo) return;
        const view = fitting(photo.bright, (this.upright ? TALL_BOX : PASSAGE_BOX).height * unit * scale * (this.upright ? TALL_REST + (1 - TALL_REST) * walk.legs : 1));
        // The lower one of two has to be drawn a little stronger, because the upper one covers it.
        const over = views[index + 1];
        context.globalAlpha = over ? (opacity * part) / Math.max(0.001, 1 - opacity * over.part) : opacity * part;
        paint(slug, view);
      });
      context.globalAlpha = 1;
    };
    const focus = (slug: string) => this.options.focus[slug] ?? 0.5;

    if (this.upright) {
      const shape = this.shapes.tall;
      const size = TALL_REST + (1 - TALL_REST) * walk.legs;
      const lower = Math.min(1, walk.legs * 4);
      const grown = (pan: number) => new DOMMatrix([size, 0, 0, size, pan * (1 - size), TALL_BOX.y * (1 - size)]);
      show(1, (slug, view) => {
        const { box, pan } = tallShot(focus(slug));
        context.fillStyle = this.pattern(context, view, box, grown(pan));
        context.fill(shape.opening);
      });
      if (!lower) return;
      const ground = { x: TALL_BOX.x, width: TALL_BOX.width, height: TALL.legs + 18 };
      show(lower, (slug, view) => {
        const { box, pan } = tallShot(focus(slug));
        context.fillStyle = this.pattern(context, view, box, grown(pan));
        // While the picture is still small it ends above the ground.
        context.fillRect(ground.x, 0, ground.width, Math.min(ground.height, TALL_BOX.y + TALL_BOX.height * size));
      });
      const top = TALL_BOX.y;
      const shade = context.createLinearGradient(0, top + TALL_BOX.height * size * 0.6, 0, top + TALL_BOX.height * size);
      shade.addColorStop(0, "rgba(7, 10, 18, 0)");
      shade.addColorStop(1, NIGHT);
      context.globalAlpha = lower * (1 - walk.light * 0.86);
      context.fillStyle = shade;
      context.fillRect(ground.x, 0, ground.width, Math.min(ground.height, top + TALL_BOX.height * size));
      context.globalAlpha = lower;
      this.rimAndLegs(context, shape, unit, 0.24);
      context.globalAlpha = 1;
      // The sheet that hides all this until it has been lowered.
      const drop = CURTAIN.y + walk.legs * CURTAIN.height;
      if (drop < CURTAIN.height) {
        const edge = context.createLinearGradient(0, drop, 0, drop + CURTAIN.edge);
        edge.addColorStop(0, "rgba(7, 10, 18, 0)");
        edge.addColorStop(1, NIGHT);
        context.fillStyle = edge;
        context.fillRect(CURTAIN.x, drop, CURTAIN.width, CURTAIN.height - drop);
      }
      return;
    }

    const shape = this.shapes.wide;
    const light = { y: -1082 - 0.06 * ARCH_BOX.height + 0.17 * ARCH_BOX.width, radius: 0.17 * ARCH_BOX.width };
    const halo = context.createRadialGradient(0, light.y, 0, 0, light.y, light.radius);
    halo.addColorStop(0, `rgba(242, 198, 109, ${(0.17 * glow).toFixed(4)})`);
    halo.addColorStop(1, "rgba(242, 198, 109, 0)");
    context.fillStyle = halo;
    context.fillRect(-light.radius, light.y - light.radius, light.radius * 2, light.radius * 2);

    show(0.34 + walk.light * 0.66, (slug, view) => {
      context.fillStyle = this.pattern(context, view, cover(PASSAGE_BOX, focus(slug)));
      context.fill(shape.passage);
    });
    context.globalAlpha = 1 - walk.light * 0.9;
    context.fillStyle = this.pattern(context, this.veil, PASSAGE_BOX);
    context.fill(shape.passage);
    context.globalAlpha = 1;
    this.rimAndLegs(context, shape, unit, 0.3);
  }

  /** `unit` is how many CSS pixels a unit of the drawing takes: lines stay as thin as they are, however large the arch. */
  private rimAndLegs(context: CanvasRenderingContext2D, shape: ReturnType<typeof drawing>, unit: number, fading: number) {
    const opacity = context.globalAlpha;
    context.lineWidth = 1 / unit;
    context.strokeStyle = "rgba(242, 198, 109, 0.2)";
    context.stroke(shape.passage);
    context.fillStyle = STONE_FILL;
    context.strokeStyle = "rgba(255, 255, 255, 0.1)";
    shape.legs.forEach((leg, index) => {
      context.globalAlpha = opacity * (1 - (index % 3) * fading);
      context.fillRect(leg.x, leg.y, leg.width, leg.height);
      context.strokeRect(leg.x, leg.y, leg.width, leg.height);
    });
    context.globalAlpha = opacity;
  }

  private drawRing(context: CanvasRenderingContext2D, scale: number, build: ArchBuild, turn: number, walk: Walk) {
    const { x, y, unit } = this.enter(context, scale, walk);
    const shape = this.upright ? this.shapes.tall : this.shapes.wide;
    const { box, face } = shape.stone;
    const { width, height } = this.place!;
    const middle = { x: 0, y: box.y + box.height / 2 };
    const side = { x: box.x + face.x, y: box.y + face.y, size: face.size };
    const centre = side.y + side.size / 2;
    const names = EASE(this.names);
    const base = this.place!.arch / ARCH_BOX.width;

    context.save();
    context.beginPath();
    context.rect(-ARCH_OUTER * 1.1, ARCH_BOX.y - 40, ARCH_OUTER * 2.2, -ARCH_BOX.y + 40);
    context.clip();
    for (let stone = 0; stone < wheelStones(build); stone++) {
      const place = wheelPlace(build, stone, turn);
      const degrees = wheelAngle(build, place, turn);
      const angle = (degrees * Math.PI) / 180;
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      // Off the screen, or below the springline.
      const at = { x: x + -sin * middle.y * unit, y: y + cos * middle.y * unit };
      const reach = (shape.reach + LIFT.tall) * unit;
      if (at.x < -reach || at.y < -reach || at.x > width + reach || at.y > height + reach) continue;
      if (cos * (box.y + box.height) - Math.abs(sin) * box.width > 0) continue;

      const demo = this.demoAt(place);
      const since = this.on.get(demo.slug) ?? 0;
      const out = EASE_OUT(since / TIMES.lift) * (this.upright ? LIFT.tall : LIFT.wide);
      const bright = EASE(clamp01(since / TIMES.dim));
      const gold = EASE(clamp01(since / TIMES.tag));

      context.save();
      context.transform(cos, sin, -sin, cos, 0, 0);
      context.translate(box.x, box.y - out);
      const view = this.stones.get(demo.slug);
      if (view) {
        // The picture stays upright while the stone turns.
        const upright = new DOMMatrix().translate(-box.x, centre - box.y).rotate(-degrees).translate(box.x, box.y - centre);
        const lay = (copies: Copy[], opacity: number) => {
          context.globalAlpha = opacity;
          context.fillStyle = this.pattern(context, fitting(copies, side.size * unit * scale), { x: side.x - box.x, y: side.y - box.y, width: side.size, height: side.size }, upright);
          context.fill(shape.outline);
        };
        if (bright < 1) lay(view.dim, 1);
        if (bright > 0) lay(view.bright, bright);
      } else {
        context.fillStyle = STONE_FILL;
        context.fill(shape.outline);
      }
      context.globalAlpha = 1 - gold;
      context.strokeStyle = "rgba(255, 255, 255, 0.17)";
      context.lineWidth = 1 / unit;
      if (gold < 1) context.stroke(shape.outline);
      if (gold > 0) {
        context.globalAlpha = gold;
        context.strokeStyle = GOLD;
        context.lineWidth = (1 + gold) / unit;
        context.stroke(shape.outline);
      }
      context.globalAlpha = 1;
      if (names > 0) {
        const tag = this.tagOf(demo, this.density());
        if (tag) {
          context.translate(-box.x, centre - box.y);
          context.rotate(-angle);
          const [wide, high] = [tag.width / base, tag.height / base];
          if (gold < 1) {
            context.globalAlpha = names;
            context.drawImage(tag.plain, -wide / 2, -high / 2, wide, high);
          }
          if (gold > 0) {
            context.globalAlpha = names * gold;
            context.drawImage(tag.gold, -wide / 2, -high / 2, wide, high);
          }
        }
      }
      context.restore();
    }
    context.restore();

    if (context === this.ring) this.stampMark(scale, walk);
    else this.drawMark(context, shape.key);
  }

  /** The mark stands in front of the wheel. */
  private drawMark(context: CanvasRenderingContext2D, key: DOMMatrix) {
    context.save();
    context.transform(key.a, key.b, key.c, key.d, key.e, key.f);
    context.fillStyle = NIGHT;
    context.strokeStyle = NIGHT;
    context.lineWidth = 2.2;
    context.fill(this.mark);
    context.stroke(this.mark);
    const shine = context.createLinearGradient(0, 11.99, 0, 51.99);
    GOLD_STOPS.forEach((color, index) => shine.addColorStop(index / 2, color));
    context.fillStyle = shine;
    context.fill(this.mark);
    context.fillStyle = NIGHT;
    context.fill(this.letter);
    context.restore();
  }

  /** At rest it never changes, so it is drawn once and laid over the ring as it is. */
  private stampMark(scale: number, walk: Walk) {
    const { ring } = this;
    const { x, y, unit } = this.enter(ring, scale, walk);
    const place = (this.upright ? this.shapes.tall : this.shapes.wide).key;
    // The mark fills the middle 37 of 64 units of its own drawing; the line around it takes another one on each side.
    const half = 20 * place.a * unit;
    const top = y + (place.f + 7 * place.d) * unit;
    const from = { x: Math.floor((x - half - this.area.x) * scale), y: Math.floor((top - this.area.y) * scale) };
    const size = { x: Math.ceil(half * 2 * scale) + 1, y: Math.ceil(48 * place.d * unit * scale) + 1 };
    const key = [from.x, from.y, size.x, size.y, unit].join(" ");
    if (this.stamp?.key !== key) {
      const matrix = ring.getTransform();
      const bitmap = bake(size.x, size.y, (context) => {
        context.setTransform(matrix.a, 0, 0, matrix.d, matrix.e - from.x, matrix.f - from.y);
        this.drawMark(context, place);
      });
      this.stamp = { key, bitmap };
    }
    ring.setTransform(1, 0, 0, 1, 0, 0);
    ring.globalAlpha = 1;
    ring.drawImage(this.stamp.bitmap, from.x, from.y);
  }
}
