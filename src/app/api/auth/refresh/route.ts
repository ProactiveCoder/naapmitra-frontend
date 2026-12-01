import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/config";
import { clearAuthCookies, refreshOnce, setAuthCookies } from "@/lib/server/auth";

// Called by the browser client when the proxy answers 401 (access token expired).
export async function POST(req: NextRequest) {
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  const tokens = refresh ? await refreshOnce(refresh) : null;
  if (!tokens) {
    const res = NextResponse.json({ detail: "Session expired" }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }
  const res = NextResponse.json({ ok: true });
  setAuthCookies(res, tokens);
  return res;
}
