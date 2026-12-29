import assert from "node:assert/strict";
import { test } from "node:test";
import { PROJECT_COUNT, PROJECTS_OVER } from "../src/content/count.ts";
import { conceptWork } from "../src/content/work.ts";

test("the portfolio holds more projects than the site says", () => {
  assert.ok(conceptWork.length > PROJECTS_OVER, `${conceptWork.length} projects, the site says ${PROJECT_COUNT}`);
  assert.equal(PROJECT_COUNT, "22+");
});
