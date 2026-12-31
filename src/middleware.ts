import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/config";

// Cheap first gate: no session cookie at all -> go to /login.
// Real checks (valid token, admin role) happen in the server layouts.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const signedIn = req.cookies.has(REFRESH_COOKIE);
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (!signedIn && !isAuthPage) {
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
  matcher: ["/", "/login", "/register", "/change-password", "/dashboard/:path*", "/profiles/:path*", "/recommend/:path*", "/admin/:path*"],
};
