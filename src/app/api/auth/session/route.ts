import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/config";
import { clearAuthCookies, refreshOnce, safeNext, setAuthCookies } from "@/lib/server/auth";

// Server components redirect here when the access cookie has expired:
// refresh once, then bounce back to the page the user wanted.
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  const tokens = refresh ? await refreshOnce(refresh) : null;

  if (!tokens) {
    const res = NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next)}`, req.url));
    clearAuthCookies(res);
    return res;
  }
  const res = NextResponse.redirect(new URL(next, req.url));
  setAuthCookies(res, tokens);
  return res;
}
