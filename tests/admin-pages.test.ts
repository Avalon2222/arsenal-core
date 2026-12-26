import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = join(import.meta.dirname, "../src/app/[lang]/(admin)");
const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => /(^|[\\/])page\.tsx$/.test(file));

test("every dashboard page checks for an admin before anything else", () => {
  assert.ok(pages.length >= 7);
  for (const page of pages) {
    const source = readFileSync(join(root, page), "utf8");
    assert.match(source, /export default async function \w+\([^\n]*\) \{\n  if \(!\(await isAdmin\(\)\)\) return null;\n/, page);
  }
});
