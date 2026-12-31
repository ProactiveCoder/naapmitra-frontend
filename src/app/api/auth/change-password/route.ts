import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/config";
import {
  backend,
  clearAuthCookies,
  refreshOnce,
  setAuthCookies,
  type Tokens,
} from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  let access = req.cookies.get(ACCESS_COOKIE)?.value;
  let refreshedTokens: Tokens | null = null;

  if (!access && refresh) {
    refreshedTokens = await refreshOnce(refresh);
    access = refreshedTokens?.access_token;
  }
  if (!access) {
    const response = NextResponse.json(
      { detail: "Not authenticated" },
      { status: 401 },
    );
    clearAuthCookies(response);
    return response;
  }

  const sendPasswordChange = (token: string) =>
    backend("/auth/me/password", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body,
    });

  let upstream: Response;
  try {
    upstream = await sendPasswordChange(access);
    if (upstream.status === 401 && refresh && !refreshedTokens) {
      refreshedTokens = await refreshOnce(refresh);
      if (refreshedTokens) {
        upstream = await sendPasswordChange(refreshedTokens.access_token);
      }
    }
  } catch {
    const response = NextResponse.json(
      { detail: "Cannot reach the server. Try again shortly." },
      { status: 502 },
    );
    if (refreshedTokens) setAuthCookies(response, refreshedTokens);
    return response;
  }
  if (!upstream.ok) {
    const response = new NextResponse(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
    if (refreshedTokens) setAuthCookies(response, refreshedTokens);
    if (upstream.status === 401 && !refreshedTokens) clearAuthCookies(response);
    return response;
  }

  const tokens = (await upstream.json()) as Tokens;
  const response = NextResponse.json({ ok: true });
  setAuthCookies(response, tokens);
  return response;
}
