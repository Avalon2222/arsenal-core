/*
 * Keeps copies of opened public pages on the visitor's device, so the site still opens on a weak
 * signal or none at all. The network always goes first: a copy is only shown when the connection
 * fails or takes longer than PATIENCE_MS, so nobody reads an old page on a working connection.
 *
 * Never touched: the dashboard, accounts, sign-in, every /api address and anything the server marks
 * as private. Raise VERSION to throw all copies away. The switch for visitors is in the cookie settings.
 */
const VERSION = 1;
const PAGES = `adfa-pages-${VERSION}`;
const FILES = `adfa-files-${VERSION}`;
const OFFLINE = "/offline.html";
const PATIENCE_MS = 3000;
const MAX_PAGES = 40;
const MAX_FILES = 240;
/** A page opened by a click inside the site is copied in the background, at most this often. */
const REFRESH_MS = 24 * 60 * 60 * 1000;

const PRIVATE = /^\/(?:(?:id|en)\/)?(?:admin|account|login|register)(?:\/|$)/;

/** "page" and "file" are handled here; everything else goes to the network as if this script did not exist. */
function kindOf(request) {
  if (request.method !== "GET") return "";
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/") || PRIVATE.test(url.pathname)) return "";
  if (request.mode === "navigate") return /\.[a-z0-9]+$/i.test(url.pathname) ? "" : "page";
  // Their addresses carry a code made from the content, so a copy can never be out of date.
  return url.pathname.startsWith("/_next/static/") || url.pathname === "/_next/image" ? "file" : "";
}

/** Only complete, public answers from this site are kept. */
function keepable(response, kind) {
  if (!response || response.status !== 200 || response.type !== "basic" || response.redirected) return false;
  if (/no-store|private/i.test(response.headers.get("cache-control") || "")) return false;
  return kind === "file" || /text\/html/i.test(response.headers.get("content-type") || "");
}

/** One copy per page, whatever campaign code its link carried. */
const pageKey = (url) => new URL(url, self.location.origin).pathname;

async function store(name, key, response) {
  try {
    await (await caches.open(name)).put(key, response);
  } catch {
    /* the device is full or storage is blocked: the site works without copies */
  }
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

const findPage = async (key) => (await caches.open(PAGES)).match(key, { ignoreVary: true });

async function offlinePage(key) {
  // The bare address leads to the Indonesian home page for some visitors; that may be the copy they have.
  if (key === "/" && (await findPage("/id"))) return Response.redirect("/id", 302);
  return (await (await caches.open(FILES)).match(OFFLINE)) || Response.error();
}

async function openPage(event) {
  const key = pageKey(event.request.url);
  const fresh = (async () => {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    if (keepable(response, "page")) event.waitUntil(store(PAGES, key, response.clone()));
    return response;
  })();
  // A slow answer still renews the copy after the old one was shown.
  event.waitUntil(fresh.then(() => Promise.all([trim(PAGES, MAX_PAGES), trim(FILES, MAX_FILES)])).catch(() => undefined));

  // Someone who presses reload wants the real page, however long it takes.
  const reload = event.request.cache === "reload" || event.request.cache === "no-cache";
  const late = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS)).then(() => (reload ? undefined : findPage(key)));
  try {
    const first = (await Promise.race([fresh, late])) || (await fresh);
    if (first.status < 500) return first;
    return (await findPage(key)) || first;
  } catch {
    return (await findPage(key)) || offlinePage(key);
  }
}

async function openFile(event) {
  const cache = await caches.open(FILES);
  const kept = await cache.match(event.request.url, { ignoreVary: true });
  if (kept) return kept;
  const response = await fetch(event.request);
  if (keepable(response, "file")) event.waitUntil(store(FILES, event.request.url, response.clone()));
  return response;
}

/** The page tells what it loaded before this script was in charge, and where the visitor went by a click. */
async function keepOpened({ page, files }) {
  const site = self.location.origin;
  const wanted = (address, mode) => kindOf({ method: "GET", url: new URL(address, site).href, mode });
  if (typeof page === "string" && wanted(page, "navigate") === "page") {
    const key = pageKey(page);
    const kept = await findPage(key);
    const age = kept ? Date.now() - Date.parse(kept.headers.get("date") || "") : Infinity;
    if (!(age < REFRESH_MS)) {
      const response = await fetch(key, { headers: { Accept: "text/html" } });
      if (keepable(response, "page")) await store(PAGES, key, response);
    }
  }
  const cache = await caches.open(FILES);
  for (const address of Array.isArray(files) ? files.slice(0, MAX_FILES) : []) {
    if (typeof address !== "string" || wanted(address, "cors") !== "file" || (await cache.match(address, { ignoreVary: true }))) continue;
    // These come out of the browser's own cache, so they cost no data.
    const response = await fetch(address, { cache: "force-cache", headers: { Accept: "image/avif,image/webp,*/*" } });
    if (keepable(response, "file")) await store(FILES, address, response);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(FILES).then((cache) => cache.add(new Request(OFFLINE, { cache: "reload" }))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith("adfa-") && name !== PAGES && name !== FILES).map((name) => caches.delete(name)));
      // The page is requested while this script wakes up, so it never makes a visit slower.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const kind = kindOf(event.request);
  if (kind === "page") event.respondWith(openPage(event));
  if (kind === "file") event.respondWith(openFile(event));
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "opened") event.waitUntil(keepOpened(event.data).catch(() => undefined));
});
