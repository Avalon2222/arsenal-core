import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * English lives at the plain paths and Indonesian under /id. Pages are stored under
 * app/[lang], so plain paths are rewritten to /en/... and a typed /en/... is redirected
 * back to the plain path, keeping a single address for each English page.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/id" || pathname.startsWith("/id/")) return NextResponse.next();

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
