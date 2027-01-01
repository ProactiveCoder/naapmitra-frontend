import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/config";

const PUBLIC_PATHS = new Set(["/", "/for-brands", "/privacy", "/terms"]);

// Cheap first gate: no session cookie at all -> allow public pages or redirect to /login.
// Real checks (valid token, admin role) happen in the server layouts.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const signedIn = req.cookies.has(REFRESH_COOKIE);
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isPublicPage = PUBLIC_PATHS.has(pathname);

  if (!signedIn && !isAuthPage && !isPublicPage) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (signedIn && isAuthPage) return NextResponse.redirect(new URL("/dashboard", req.url));
  // Let server layouts know which page was requested (used to return after a token refresh)
  const headers = new Headers(req.headers);
  headers.set("x-pathname", pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
