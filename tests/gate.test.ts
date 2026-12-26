import assert from "node:assert/strict";
import { test } from "node:test";
import { GATE_FOCUS, GATE_LEAD, GATE_STONES } from "../src/content/gate.ts";
import { conceptWork } from "../src/content/work.ts";
import { ARCH_BOX, ARCH_OUTER, TALL, WIDE, archLegs, keyScale, keyTransform, wheelAngle, wheelPhase, wheelPlace, wheelPull, wheelStone, wheelStones, wheelTop } from "../src/lib/arch.ts";
import { KEYSTONE_PATH } from "../src/lib/keystone.ts";

const numbers = (text: string) => (text.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

const BUILDS = { WIDE, TALL };

test("the stones fill half a circle, with one place at the top for the keystone", () => {
  for (const [name, build] of Object.entries(BUILDS)) {
    assert.equal((180 / build.pitch) % 1, 0, `${name}: half a circle holds a whole number of stones`);
    assert.equal(wheelAngle(build, wheelTop(build)), 0, `${name}: a place at the top`);
    assert.ok(wheelStones(build) * build.pitch - 180 === 2 * build.pitch, `${name}: two stones wait out of sight`);
  }
  // On the wide arch the demos of GATE_STONES stand left and right of the keystone when the page opens.
  assert.equal(180 / WIDE.pitch - 1, GATE_STONES.length);
});

test("a stone changes its demo only where nobody can see it", () => {
  for (const [name, build] of Object.entries(BUILDS)) {
    const stones = wheelStones(build);
    const hidden = 90 + build.pitch / 2;
    const places = Array.from({ length: stones }, (_, stone) => wheelPlace(build, stone, 0));
    for (let step = 1; step <= 4000; step++) {
      const turn = step / 100;
      const now = places.map((_, stone) => wheelPlace(build, stone, turn));
      assert.equal(new Set(now).size, stones, `${name}: every stone has a place of its own`);
      now.forEach((place, stone) => {
        const angle = wheelAngle(build, place, turn);
        assert.ok(Math.abs(angle) <= (stones * build.pitch) / 2 + 1e-6, `${name}: stone ${stone} at ${angle}`);
        if (place === places[stone]) return;
        assert.equal(place, places[stone]! + stones, `${name}: it goes on one round further`);
        assert.ok(wheelAngle(build, places[stone]!, turn) <= -hidden, `${name}: it had gone down on the left`);
        assert.ok(angle >= hidden, `${name}: it starts again below the springline on the right`);
        places[stone] = place;
      });
    }
    // Against the clock: as the wheel turns, a place moves to the left.
    assert.ok(wheelAngle(build, 3, 1) < wheelAngle(build, 3, 0));
  }
});

test("turned back by hand, however far, a stone still changes its demo out of sight and its animation still runs", () => {
  for (const [name, build] of Object.entries(BUILDS)) {
    const stones = wheelStones(build);
    const reach = (stones * build.pitch) / 2;
    const hidden = 90 + build.pitch / 2;
    const places = Array.from({ length: stones }, (_, stone) => wheelPlace(build, stone, 0));
    for (let step = 1; step <= 6000; step++) {
      const turn = -step / 100;
      for (let stone = 0; stone < stones; stone++) {
        const phase = wheelPhase(build, stone, turn);
        assert.ok(phase >= 0 && phase < stones, `${name}: the time of an animation is never negative`);
        const place = wheelPlace(build, stone, turn);
        const angle = wheelAngle(build, place, turn);
        // What the browser plays and what the script believes are the same angle.
        const apart = Math.abs(reach - phase * build.pitch - angle) % (reach * 2);
        assert.ok(Math.min(apart, reach * 2 - apart) < 1e-6, `${name}: stone ${stone} at ${angle}`);
        if (place === places[stone]) continue;
        assert.equal(place, places[stone]! - stones, `${name}: it goes back one round`);
        assert.ok(wheelAngle(build, places[stone]!, turn) >= hidden && angle <= -hidden, `${name}: from below the right foot to below the left one`);
        places[stone] = place;
      }
    }
  }
});

test("a stone stays under the hand that turns the wheel", () => {
  const at = (radius: number, degrees: number) => ({ x: radius * Math.sin((degrees * Math.PI) / 180), y: -radius * Math.cos((degrees * Math.PI) / 180) });
  for (const build of Object.values(BUILDS)) {
    const near = (value: number, wanted: number) => assert.ok(Math.abs(value - wanted) < 1e-9, `${value}, not ${wanted}`);
    // To the left is against the clock, the way the wheel turns by itself.
    near(wheelPull(build, at(860, 10), at(860, 10 - build.pitch)), 1);
    near(wheelPull(build, at(860, -50), at(860, -50 + build.pitch)), -1);
    // All the way round, past the point where the angle jumps from 180 to -180.
    near(wheelPull(build, at(860, 175), at(860, -175)), -10 / build.pitch);
    // Close to the centre the wheel does not spin wildly.
    assert.ok(Math.abs(wheelPull(build, at(20, -60), at(20, 60))) < 0.4);
  }
});

test("the picture on a stone covers it at every angle", () => {
  for (const build of Object.values(BUILDS)) {
    const { box, d, clip, face } = wheelStone(build);
    assert.doesNotMatch(d + clip, /NaN|undefined/);
    const centre = { x: face.x + face.size / 2, y: face.y + face.size / 2 };
    assert.ok(Math.abs(centre.x - box.width / 2) < 0.02, "the picture turns around the axis of the stone");
    const corners = numbers(clip);
    for (let index = 0; index < corners.length; index += 2) {
      const x = (corners[index]! / 100) * box.width;
      const y = (corners[index + 1]! / 100) * box.height;
      assert.ok(x > -0.1 && x < box.width + 0.1 && y > -0.1 && y < box.height + 0.1);
      assert.ok(Math.hypot(x - centre.x, y - centre.y) <= face.size / 2, "inside the circle the turning picture always covers");
    }
  }
});

test("the keystone is the brand mark itself, enlarged into its slot", () => {
  // The first move and the two line ends of the mark give its four corners.
  const [left, top, , , , , , right, , bottomRight, bottom] = numbers(KEYSTONE_PATH);
  assert.equal((left! + right!) / 2, 32, "the mark is centred in its 64 box");
  for (const [name, build] of Object.entries(BUILDS)) {
    const [shiftX, shiftY, scale] = numbers(keyTransform(build));
    assert.ok(Math.abs(scale! - keyScale(build)) < 0.001);
    // Centred on the axis of the arch, and standing a little proud of the ring at both ends.
    assert.ok(Math.abs(shiftX! + 32 * scale!) < 0.05);
    const topY = shiftY! + top! * scale!;
    const bottomY = shiftY! + bottom! * scale!;
    assert.ok(topY < -ARCH_OUTER && topY > ARCH_BOX.y, `${name}: top of the keystone at ${topY}`);
    assert.ok(bottomY > -build.inner && bottomY < -build.inner + 60, `${name}: bottom of the keystone at ${bottomY}`);
    // It hides most of the stone that passes behind it.
    const cover = (Math.atan2((bottomRight! - 32) * scale!, -bottomY) * 180) / Math.PI;
    assert.ok(cover > (build.pitch / 2) * 0.7 && cover <= build.pitch / 2, `${name}: the keystone covers ${cover} degrees on each side`);
  }
});

test("the legs run from the springline to their depth, on both sides", () => {
  for (const [blocks, build] of [
    [3, WIDE],
    [7, TALL],
  ] as const) {
    const legs = archLegs(build, blocks);
    assert.equal(legs.length, blocks * 2);
    for (const leg of legs) {
      assert.ok(leg.y > 0 && leg.y + leg.height <= build.legs + 0.01);
      assert.equal(leg.width, ARCH_OUTER - build.inner);
      assert.ok(leg.x === -ARCH_OUTER || leg.x === build.inner);
    }
    assert.ok(Math.abs(Math.max(...legs.map((leg) => leg.y + leg.height)) - build.legs) < 0.5);
  }
  assert.ok(ARCH_BOX.y + ARCH_BOX.height >= WIDE.legs, "the drawing has room for the legs");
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
