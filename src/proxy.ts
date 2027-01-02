import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLang } from "./lib/i18n";
import { COOKIE_SECONDS, formatSettings, LANG_COOKIE, parseSettings, PRIVACY_COOKIE } from "./lib/privacy";

/**
 * English lives at the plain paths and Indonesian under /id. Pages are stored under
 * app/[lang], so plain paths are rewritten to /en/... and a typed /en/... is redirected
 * back to the plain path, keeping a single address for each English page.
 * The old About, Contact and Services pages redirect to their sections on the home page.
 */
/** Pages that became sections of the one-page home: /about now lives at /#about, and so on. */
const SECTIONS: Record<string, string> = { "/about": "about", "/contact": "contact", "/services": "services" };

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const indonesian = pathname === "/id" || pathname.startsWith("/id/");
  const bare = (indonesian ? pathname.slice(3) : pathname.startsWith("/en/") ? pathname.slice(3) : pathname).replace(/\/+$/, "");
  const section = SECTIONS[bare];
  if (section) {
    const url = request.nextUrl.clone();
    url.pathname = indonesian ? "/id" : "/";
    url.hash = section;
    return NextResponse.redirect(url, 308);
  }

  const page = (request.headers.get("accept") || "").includes("text/html");
  if (indonesian) return renewed(request, NextResponse.next(), page);

  // Someone who picked Indonesian before types the bare address and lands in Indonesian. Only the home page:
  // a link to any other page keeps the language it was shared in. Crawlers have no cookie, so they see "/" as it is,
  // and a click inside the site asks for data instead of a document, so it is never sent elsewhere.
  if (pathname === "/" && page && request.cookies.get(LANG_COOKIE)?.value === "id") {
    const url = request.nextUrl.clone();
    url.pathname = "/id";
    const response = NextResponse.redirect(url, 307);
    response.headers.set("Cache-Control", "private, no-store");
    return renewed(request, response, page);
  }

  const url = request.nextUrl.clone();
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return renewed(request, NextResponse.rewrite(url), page);
}

/** Sets the visitor's own choices again, so they last 180 days from the latest visit (see src/lib/keep.ts). Without a choice there is no cookie. */
function renewed(request: NextRequest, response: NextResponse, page: boolean): NextResponse {
  if (!page) return response;
  const lang = request.cookies.get(LANG_COOKIE)?.value;
  const off = formatSettings(parseSettings(request.cookies.get(PRIVACY_COOKIE)?.value));
  const options = { path: "/", maxAge: COOKIE_SECONDS, sameSite: "lax", secure: request.nextUrl.protocol === "https:" } as const;
  if (isLang(lang)) response.cookies.set(LANG_COOKIE, lang, options);
  if (off) response.cookies.set(PRIVACY_COOKIE, off, options);
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|icon|apple-icon|opengraph-image|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|favicon\\.ico|.*\\.[a-z0-9]+$).*)"],
};
