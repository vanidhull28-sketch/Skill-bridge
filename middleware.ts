import { NextResponse, type NextRequest } from "next/server";

/**
 * Cheap edge gate: bounces signed-out visitors away from /admin before the page
 * renders. The real authorisation (session lookup + role check) happens in the
 * server component / API handler, because the database is Node-only.
 */
export function middleware(request: NextRequest) {
  const hasCookie = Boolean(request.cookies.get("sb_session")?.value);
  if (hasCookie) return NextResponse.next();

  const url = request.nextUrl.clone();
  const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  url.pathname = "/login";
  url.search = `next=${encodeURIComponent(next)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
