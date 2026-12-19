import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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

  if (indonesian) return NextResponse.next();

  const url = request.nextUrl.clone();
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api/|_next/|icon|apple-icon|opengraph-image|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|favicon\\.ico|.*\\.[a-z0-9]+$).*)"],
};
