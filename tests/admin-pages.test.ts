import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = join(import.meta.dirname, "../src/app/[lang]/(admin)");
const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => /(^|[\\/])page\.tsx$/.test(file));

test("every dashboard page checks for an admin before anything else", () => {
  assert.ok(pages.length >= 9);
  for (const page of pages) {
    const source = readFileSync(join(root, page), "utf8");
    assert.match(source, /export default async function \w+\([^\n]*\) \{\n  if \(!\(await isAdmin\(\)\)\) return null;\n/, page);
  }
});

test("every dashboard API answers 404 to anyone but an admin, before reading the request", () => {
  const api = join(import.meta.dirname, "../src/app/api/admin");
  const routes = readdirSync(api, { recursive: true, encoding: "utf8" }).filter((file) => /route\.ts$/.test(file));
  assert.ok(routes.length >= 3);
  for (const route of routes) {
    const source = readFileSync(join(api, route), "utf8");
    const handlers = source.match(/export async function (GET|POST|PUT|PATCH|DELETE)\([^\n]*\n[^\n]*/g) ?? [];
    assert.ok(handlers.length, route);
    for (const handler of handlers) assert.match(handler, /\n  if \(!\(await isAdmin\(\)\)\) return new Response\("Not found", \{ status: 404/, route);
  }
});

test("every action of the dashboard asks for an admin first", () => {
  const source = readFileSync(join(import.meta.dirname, "../src/lib/auth/admin-actions.ts"), "utf8");
  const actions = source.split("export async function ").slice(1);
  assert.ok(actions.length >= 10);
  for (const action of actions) assert.match(action.split("\n").slice(1, 2).join(""), /await requireAdmin\(\);$/, action.slice(0, 40));
});
