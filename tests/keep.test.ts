import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";
import { visitorFrom } from "../src/lib/analytics/record.ts";
import { cookieFrom, formatSettings, parseSettings } from "../src/lib/privacy.ts";

const SITE = "https://adfastones.com";
const sw = (() => {
  const self = { location: { origin: SITE }, addEventListener: () => undefined, skipWaiting: () => undefined };
  const context = createContext({ self, URL, setTimeout });
  runInContext(readFileSync("public/sw.js", "utf8"), context);
  return runInContext("({ kindOf, keepable, pageKey })", context) as {
    kindOf: (request: { method: string; url: string; mode: string }) => string;
    keepable: (response: unknown, kind: string) => boolean;
    pageKey: (url: string) => string;
  };
})();
const open = (path: string) => sw.kindOf({ method: "GET", url: SITE + path, mode: "navigate" });
const load = (path: string) => sw.kindOf({ method: "GET", url: SITE + path, mode: "cors" });

test("accounts, the dashboard and every API answer stay out of the copies on the device", () => {
  for (const path of ["/admin", "/id/admin", "/id/admin/briefs?client=3", "/account", "/id/account", "/login", "/login?next=%2Fadmin", "/id/register"]) assert.equal(open(path), "", path);
  for (const path of ["/api/me", "/api/avatar/3?v=1", "/api/brief/file/2", "/api/admin/export"]) {
    assert.equal(load(path), "", path);
    assert.equal(open(path), "", path);
  }
  assert.equal(sw.kindOf({ method: "POST", url: `${SITE}/`, mode: "navigate" }), "");
  assert.equal(sw.kindOf({ method: "GET", url: "https://api.web3forms.com/submit", mode: "cors" }), "");
});

test("public pages and files whose address names their content are kept", () => {
  for (const path of ["/", "/id", "/pricing?utm_source=instagram", "/id/artikel/hpp", "/brief", "/administrasi"]) assert.equal(open(path), "page", path);
  for (const path of ["/_next/static/immutable/chunks/a.js", "/_next/image?url=%2Fa.webp&w=640&q=75"]) assert.equal(load(path), "file", path);
  // A download, a film opened by itself and the data behind a click go straight to the network.
  for (const path of ["/unduh/stok-barang.xlsx", "/video/alur-kerja-id.mp4", "/sitemap.xml"]) assert.equal(open(path), "", path);
  assert.equal(load("/pricing?_rsc=abc"), "");
  assert.equal(sw.pageKey(`${SITE}/pricing?utm_source=instagram#x`), "/pricing");
});

test("private, broken or redirected answers are never kept", () => {
  const answer = (headers: Record<string, string>, more = {}) => ({ status: 200, type: "basic", redirected: false, headers: new Headers({ "content-type": "text/html; charset=utf-8", ...headers }), ...more });
  assert.equal(sw.keepable(answer({ "cache-control": "public, max-age=0, must-revalidate" }), "page"), true);
  assert.equal(sw.keepable(answer({ "cache-control": "private, no-cache, no-store" }), "page"), false);
  assert.equal(sw.keepable(answer({ "content-type": "application/json" }), "page"), false);
  for (const more of [{ status: 403 }, { status: 404 }, { status: 500 }, { redirected: true }, { type: "opaqueredirect" }]) assert.equal(sw.keepable(answer({}, more), "page"), false, JSON.stringify(more));
});

test("the settings cookie names only what is off, and ignores anything else", () => {
  const all = { choices: true, pages: true, statistics: true };
  assert.deepEqual(parseSettings(undefined), all);
  assert.deepEqual(parseSettings("nonsense.<script>"), all);
  assert.equal(formatSettings(all), "");
  const off = { choices: true, pages: false, statistics: false };
  assert.deepEqual(parseSettings(formatSettings(off)), off);
  assert.equal(cookieFrom("a=1; adfa_privacy=statistics; xadfa_privacy=pages", "adfa_privacy"), "statistics");
  assert.equal(cookieFrom("", "adfa_privacy"), undefined);
});

test("a visitor who switched the statistics off is not counted", async () => {
  const headers = new Headers({ "user-agent": "Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36", cookie: "adfa_lang=id; adfa_privacy=statistics" });
  assert.equal(await visitorFrom(headers), null);
});
