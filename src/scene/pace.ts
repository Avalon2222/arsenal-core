/** How many frames are looked at before a decision, and how slow the middle one has to be (about 45 frames a second). */
const FRAMES = 30;
const SLOW_MS = 22;
/** Sharpness of the scene, step by step. */
const STEPS = [1, 0.8, 0.64];

/**
 * Keeps the scene fluid on a slow device: when frames take too long, it is drawn with fewer pixels.
 * If that does not help, something else holds the frames back (a phone that saves battery shows only
 * 30 a second, whatever is drawn), so the scene gets its sharpness back and keeps it.
 */
export class Pace {
  private gaps: number[] = [];
  private step = 0;
  private before = 0;
  private settled = false;
  private apply: (quality: number) => boolean;

  /** `apply` sets the sharpness and answers whether that changed anything. */
  constructor(apply: (quality: number) => boolean) {
    this.apply = apply;
  }

  /** A new scene starts at the sharpness that was found for the last one. */
  reset() {
    this.gaps = [];
    if (this.step) this.apply(STEPS[this.step]!);
  }

  /** The time since the previous frame, for frames that follow each other directly. */
  frame(gap: number) {
    // A single long pause comes from the page, not from the drawing.
    if (this.settled || gap <= 0 || gap > 250) return;
    this.gaps.push(gap);
    if (this.gaps.length < FRAMES) return;
    const middle = [...this.gaps].sort((a, b) => a - b)[FRAMES / 2]!;
    this.gaps = [];
    if (this.step && middle > this.before * 0.88) {
      this.step--;
      this.settled = true;
      this.apply(STEPS[this.step]!);
      return;
    }
    if (middle <= SLOW_MS) return;
    this.before = middle;
    if (this.step + 1 < STEPS.length && this.apply(STEPS[this.step + 1]!)) this.step++;
    else this.settled = true;
  }
}
