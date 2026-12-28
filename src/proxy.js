import { NextResponse } from "next/server";

// English is served without a prefix (/projects), French under /fr (/fr/projects).
// Unprefixed requests are rewritten to /en/... so every page receives `lang`;
// /en/... is redirected to the unprefixed URL to keep a single canonical address.
export function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/fr" || pathname.startsWith("/fr/")) return NextResponse.next();

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, API routes, metadata files and anything with a file extension.
  matcher: ["/((?!_next/|api/|favicon|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|.*\\.[^/]+$).*)"],
};
