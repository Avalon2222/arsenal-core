import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const src = join(import.meta.dirname, "../src");
const read = (path: string) => readFileSync(join(src, path), "utf8");

test("a button that waits for the server says so, which is what makes it glint", () => {
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
  let found = 0;
  for (const file of files) {
    for (const line of read(file).split("\n")) {
      if (!/<button[^\n]*className="btn[^\n]*disabled=\{(pending|starting|resetting|busy|sending|saving)\b/.test(line)) continue;
      found += 1;
      assert.match(line, /aria-busy=\{/, `${file}: ${line.trim()}`);
    }
  }
  assert.ok(found >= 12);
});

test("the dashboard skeleton draws outlines only and reads no data", () => {
  for (const file of ["app/[lang]/(admin)/admin/loading.tsx", "components/admin/PageBones.tsx", "components/Bones.tsx"]) {
    assert.doesNotMatch(read(file), /lib\/(analytics|auth|db|whatsapp|instagram)|fetch\(/, file);
  }
});

test("cards that are revealed on scroll lift with translate, because the reveal owns their transform", () => {
  const css = read("app/touch.css");
  for (const card of [".pack:hover", ".svc-card:hover"]) {
    const rule = css.slice(css.indexOf(`  ${card} {`)).split("}")[0]!;
    assert.match(rule, /translate: 0 -\dpx/, card);
    assert.doesNotMatch(rule, /transform:/, card);
  }
});
