import assert from "node:assert/strict";
import { test } from "node:test";
import { GATE_FOCUS, GATE_LEAD, GATE_STONES } from "../src/content/gate.ts";
import { conceptWork } from "../src/content/work.ts";
import { ARCH_BOX, ARCH_INNER, ARCH_OUTER, KEY_SCALE, KEY_TRANSFORM, LEG_DEPTH, LEG_DEPTH_TALL, archLegs, archStones } from "../src/lib/arch.ts";
import { KEYSTONE_PATH } from "../src/lib/keystone.ts";

const numbers = (text: string) => (text.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test("the arch has one stone for each demo on it, mirrored around the keystone", () => {
  const stones = archStones(4);
  assert.equal(stones.length, GATE_STONES.length);
  assert.deepEqual(
    stones.map((stone) => stone.side),
    ["left", "left", "left", "left", "right", "right", "right", "right"],
  );
  for (let index = 0; index < 4; index++) {
    const left = stones[index]!;
    const right = stones[stones.length - 1 - index]!;
    assert.ok(Math.abs(left.box.x + right.box.x + right.box.width) < 0.02, "boxes mirror each other");
    assert.equal(left.box.y, right.box.y);
    assert.equal(left.box.width, right.box.width);
    assert.ok(Math.abs(left.out.x + right.out.x) < 0.002 && left.out.y === right.out.y);
  }
});

test("every stone lies in the ring, above the springline, and has a label spot on the drawing", () => {
  for (const stone of archStones(4)) {
    const { x, y, width, height } = stone.box;
    assert.ok(x >= -ARCH_OUTER - 0.01 && x + width <= ARCH_OUTER + 0.01);
    assert.ok(y >= -ARCH_OUTER - 0.01 && y + height <= 0.01);
    // No stone reaches across the middle, where the keystone stands.
    assert.ok(stone.side === "left" ? x + width < 0 : x > 0);
    assert.ok(stone.at.x > 0 && stone.at.x < 1 && stone.at.y > 0 && stone.at.y < 1);
    assert.ok(Math.abs(Math.hypot(stone.out.x, stone.out.y) - 1) < 0.01);
    assert.ok(stone.out.y <= 0, "a chosen stone moves up and outwards, never down");
    assert.doesNotMatch(stone.d, /NaN|undefined/);
  }
});

test("the keystone is the brand mark itself, enlarged into its slot", () => {
  // The first move and the two line ends of the mark give its four corners.
  const [left, top, , , , , , right, , bottomRight, bottom] = numbers(KEYSTONE_PATH);
  assert.equal((left! + right!) / 2, 32, "the mark is centred in its 64 box");
  const [shiftX, shiftY, scale] = numbers(KEY_TRANSFORM);
  assert.ok(Math.abs(scale! - KEY_SCALE) < 0.001);
  // Centred on the axis of the arch, and standing a little proud of the ring at both ends.
  assert.ok(Math.abs(shiftX! + 32 * scale!) < 0.05);
  const topY = shiftY! + top! * scale!;
  const bottomY = shiftY! + bottom! * scale!;
  assert.ok(topY < -ARCH_OUTER && topY > -ARCH_OUTER - 80, `top of the keystone at ${topY}`);
  assert.ok(bottomY > -ARCH_INNER && bottomY < -ARCH_INNER + 60, `bottom of the keystone at ${bottomY}`);
  // The neighbouring stones start beside it, not under it.
  const halfBottom = (bottomRight! - 32) * scale!;
  const stones = archStones(4);
  const beside = stones[4]!;
  assert.ok(beside.box.x > halfBottom, "the first stone on the right clears the keystone at its narrow end");
});

test("the legs run from the springline to their depth, on both sides", () => {
  for (const [blocks, depth] of [
    [3, LEG_DEPTH],
    [7, LEG_DEPTH_TALL],
  ] as const) {
    const legs = archLegs(blocks, depth);
    assert.equal(legs.length, blocks * 2);
    for (const leg of legs) {
      assert.ok(leg.y > 0 && leg.y + leg.height <= depth + 0.01);
      assert.equal(leg.width, ARCH_OUTER - ARCH_INNER);
      assert.ok(leg.x === -ARCH_OUTER || leg.x === ARCH_INNER);
    }
    assert.ok(Math.abs(Math.max(...legs.map((leg) => leg.y + leg.height)) - depth) < 0.5);
  }
  assert.ok(ARCH_BOX.y + ARCH_BOX.height >= LEG_DEPTH, "the drawing has room for the legs");
});

test("each stone carries a concept demo that is live on our own domain and has a screenshot", () => {
  assert.equal(new Set(GATE_STONES).size, GATE_STONES.length, "no demo sits on two stones");
  assert.ok(GATE_STONES.includes(GATE_LEAD), "the demo behind the arch is on a stone");
  for (const slug of GATE_STONES) {
    const item = conceptWork.find((entry) => entry.slug === slug);
    assert.ok(item, `${slug} is a concept project`);
    assert.ok(item.image, `${slug} has a screenshot`);
    assert.match(item.live, /^https:\/\/[a-z0-9-]+\.adfastones\.com\/?$/, `${slug} is live`);
  }
  for (const [slug, focus] of Object.entries(GATE_FOCUS)) {
    assert.ok(GATE_STONES.includes(slug), `${slug} has a focus but no stone`);
    assert.ok(focus >= 0 && focus <= 1);
  }
});
