/** Sharpness of a scene, step by step: the part of the pixels of the screen that is drawn in each direction. */
const STEPS = [1, 0.8, 0.64, 0.5, 0.4];
/** A frame that takes longer than this is late (about 45 frames a second). */
const SLOW_MS = 22;
/** What a frame should take. */
const GOAL_MS = 16.7;
/** Frames looked at before a decision; far fewer are enough when the drawing is hopelessly late. */
const FRAMES = 14;
const HOPELESS_MS = 40;
const FEW_FRAMES = 6;
/** Nobody should sit through six pictures of this kind: three that all take so long are proof enough. */
const FROZEN_MS = 110;
const FROZEN_FRAMES = 3;
/** The first frames after a change pay for the change itself. */
const WARM_UP = 2;
/** So many smooth frames in a row ask for more sharpness again. */
const CALM_FRAMES = 240;

/**
 * Keeps a scene fluid on a slow device: when frames take too long, it is drawn with fewer pixels, as
 * many steps down as the delay calls for. If that does not help, something else holds the frames back
 * (a phone that saves battery shows only 30 a second, whatever is drawn), so the scene gets its
 * sharpness back. A device that was only busy for a moment, as most are while a page opens, climbs
 * back up; a step that proved too much is not tried again.
 */
export class Pace {
  private gaps: number[] = [];
  private skip = WARM_UP;
  private step = 0;
  private from: { step: number; middle: number } | null = null;
  /** The sharpest step that may still be tried. */
  private best = 0;
  private climbing = false;
  private futile = 0;
  private apply: (quality: number) => boolean;
  private floor: number;

  /** `apply` sets the sharpness and answers whether that changed anything; below `floor` it is never asked to go. */
  constructor(apply: (quality: number) => boolean, floor = 0) {
    this.apply = apply;
    this.floor = floor;
  }

  get quality() {
    return STEPS[this.step]!;
  }

  /** Starts a harder scene where an easier one on the same device already had to go. */
  atMost(quality: number) {
    if (this.futile > 1 || this.quality <= quality) return;
    const step = STEPS.findIndex((value) => value <= quality);
    this.from = null;
    this.go(step < 0 ? STEPS.length - 1 : step);
  }

  /** A new scene starts at the sharpness that was found for the last one. */
  reset() {
    this.gaps = [];
    this.skip = WARM_UP;
    if (this.step) this.apply(this.quality);
  }

  /** The time since the previous frame, for frames that follow each other directly. */
  frame(gap: number) {
    // One very long pause comes from the page, not from the drawing. Two scenes in a row that need this long do.
    if (this.futile > 1 || gap <= 0 || gap > 600) return;
    if (this.skip) {
      this.skip--;
      return;
    }
    this.gaps.push(gap);
    const count = this.gaps.length;
    const frozen = count >= FROZEN_FRAMES && this.gaps.slice(-FROZEN_FRAMES).every((time) => time > FROZEN_MS);
    if (count < FEW_FRAMES && !frozen) return;
    const last = this.gaps.slice(-FRAMES).sort((a, b) => a - b);
    const middle = last[last.length >> 1]!;
    if (count < FRAMES && middle < HOPELESS_MS) return;

    if (this.from) {
      const { step, middle: before } = this.from;
      this.from = null;
      if (middle > SLOW_MS && middle > before * 0.88) {
        this.futile++;
        this.go(step);
        return;
      }
    }
    if (middle > SLOW_MS) {
      if (this.climbing) this.best = this.step + 1;
      this.climbing = false;
      // The time goes with the number of pixels, which is the square of the sharpness.
      const wanted = this.quality * Math.sqrt(GOAL_MS / middle);
      let next = this.step + 1;
      while (next + 1 < STEPS.length && STEPS[next]! > wanted) next++;
      while (next > this.step && (next >= STEPS.length || STEPS[next]! < this.floor)) next--;
      if (next > this.step) {
        this.from = { step: this.step, middle };
        this.go(next);
      } else this.gaps = [];
      return;
    }
    if (count < CALM_FRAMES) return;
    this.gaps = [];
    if (this.step > this.best) {
      this.climbing = true;
      this.go(this.step - 1);
    }
  }

  private go(step: number) {
    this.step = step;
    this.gaps = [];
    this.skip = WARM_UP;
    this.apply(this.quality);
  }
}
