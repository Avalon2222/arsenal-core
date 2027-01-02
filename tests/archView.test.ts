import assert from "node:assert/strict";
import { test } from "node:test";
import { follow, walkAt } from "../src/lib/archView.ts";

/** Plays a visitor who scrolls and returns where the scene stood in every frame. */
function play(target: (time: number) => number, frame: number, length = 3000, beyond: (time: number) => number = () => 0) {
  const seen = [0];
  for (let time = frame; time <= length; time += frame) seen.push(follow(seen.at(-1)!, target(time), frame, beyond(time)));
  return seen;
}
const steps = (seen: number[]) => seen.slice(1).map((p, index) => Math.abs(p - seen[index]!));

/** A mouse wheel: eight jumps to the end of the walk. */
const wheel = (time: number) => Math.min(1, Math.ceil(time / 90) / 8);

test("the jumps of a mouse wheel become a glide", () => {
  const seen = play(wheel, 1000 / 60);
  assert.equal(seen.at(-1), 1);
  assert.ok(Math.max(...steps(seen)) < 0.03, `moves ${Math.max(...steps(seen))} in one frame`);
});

test("no stage of the walk is skipped, also at ten frames a second and with one push to the end", () => {
  for (const frame of [1000 / 60, 50, 100]) {
    for (const target of [wheel, () => 1]) {
      const walk = play(target, frame).map((p) => walkAt(p, false, 3.2));
      for (const [name, stage] of Object.entries({
        "the arch grows": walk.filter(({ zoom, arch }) => zoom > 1.05 && zoom < 2.5 && arch > 0.5),
        "the picture lights up": walk.filter(({ light }) => light > 0.1 && light < 0.95),
        "the arch gives way": walk.filter(({ arch }) => arch > 0.05 && arch < 0.95),
        "the room comes up": walk.filter(({ room }) => room > 0.05 && room < 0.95),
      }))
        assert.ok(stage.length > 0, `${name}: not seen with ${Math.round(frame)} ms per frame`);
    }
  }
});

test("the scene arrives exactly where the page stands, in both directions, and stays", () => {
  assert.deepEqual(play(() => 0.37, 16).slice(-3), [0.37, 0.37, 0.37]);
  const back = play((time) => (time < 1500 ? 1 : 0), 16, 4000);
  assert.equal(back.at(-1), 0);
  for (const p of back) assert.ok(p >= 0 && p <= 1);
});

test("who has already scrolled on does not see the arch linger", () => {
  const still = play(() => 1, 16, 400);
  const gone = play(() => 1, 16, 400, () => 0.8);
  assert.ok(gone.at(-1)! > still.at(-1)!);
  assert.ok(gone.at(-1)! > 0.95);
});

test("the walk begins with the arch as it rests and ends in the room", () => {
  for (const upright of [false, true]) {
    assert.deepEqual(walkAt(0, upright, 3), { zoom: 1, lowered: 0, legs: 0, light: 0, arch: 1, words: 1, room: 0 });
    const end = walkAt(1, upright, 3);
    assert.ok(Math.abs(end.zoom - 3) < 1e-9);
    assert.deepEqual([end.arch, end.words, end.room], [0, 0, 1]);
  }
});
