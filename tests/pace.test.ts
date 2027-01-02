import assert from "node:assert/strict";
import { test } from "node:test";
import { Pace } from "../src/scene/pace.ts";

/** Plays frames on a made-up device and returns the sharpness it ends with. */
function play(cost: (quality: number, frame: number) => number, frames: number, floor = 0) {
  let quality = 1;
  const seen = [1];
  const pace = new Pace((next) => {
    quality = next;
    seen.push(next);
    return true;
  }, floor);
  for (let frame = 0; frame < frames; frame++) pace.frame(Math.max(16.7, cost(quality, frame)));
  return { quality, seen };
}

test("a fast device keeps every pixel", () => {
  assert.deepEqual(play(() => 8, 2000).seen, [1]);
});

test("a slow device is fluid again within a few frames", () => {
  const cost = (quality: number) => 90 * quality * quality;
  const { quality } = play(cost, 20);
  assert.ok(cost(quality) <= 22, `still ${cost(quality)} ms at ${quality}`);
  // And it does not go back to what was too much, however long it runs.
  assert.ok(cost(play(cost, 5000).quality) <= 23);
});

test("a pause at the start does not cost sharpness for good", () => {
  assert.equal(play((_, frame) => (frame < 30 ? 60 : 8), 3000).quality, 1);
});

test("a screen that shows 30 frames a second, whatever is drawn, keeps its sharpness", () => {
  assert.equal(play(() => 33.3, 3000).quality, 1);
});

test("it never goes below the floor", () => {
  const { seen } = play((quality) => 300 * quality * quality, 2000, 0.75);
  assert.ok(Math.min(...seen) >= 0.75);
});

test("a step that proved too much is tried only once more", () => {
  const { seen } = play((quality) => 40 * quality * quality, 6000);
  assert.ok(seen.length < 10, `changed ${seen.length} times`);
});
