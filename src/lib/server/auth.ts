import { cache } from "react";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE, API_PREFIX, BACKEND_URL, REFRESH_COOKIE, REFRESH_MAX_AGE,
} from "@/lib/config";
import type { User } from "@/lib/types";

export interface Tokens { access_token: string; refresh_token: string }

export function backend(path: string, init: RequestInit = {}) {
  return fetch(`${BACKEND_URL}${API_PREFIX}${path}`, { ...init, cache: "no-store" });
}

/** Seconds until a JWT expires (read from its payload; the backend still verifies it). */
function secondsLeft(jwt: string): number {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString());
    return Math.max(0, Math.floor(payload.exp - Date.now() / 1000));
  } catch {
    return 0;
  }
}

const base = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.COOKIE_SECURE === "true",
  path: "/",
});

export function setAuthCookies(res: NextResponse, t: Tokens) {
  res.cookies.set(ACCESS_COOKIE, t.access_token, {
    ...base(),
    maxAge: Math.max(secondsLeft(t.access_token) - 10, 1),
  });
  res.cookies.set(REFRESH_COOKIE, t.refresh_token, { ...base(), maxAge: REFRESH_MAX_AGE });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", { ...base(), maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { ...base(), maxAge: 0 });
}

/**
 * Refresh tokens are single-use and the backend revokes ALL sessions if one is replayed.
 * Parallel requests carrying the same expired session must therefore share ONE refresh call.
 * (In-memory, so it covers a single server instance. See README for multi-instance setups.)
 */
const inflight = new Map<string, Promise<Tokens | null>>();

export function refreshOnce(refreshToken: string): Promise<Tokens | null> {
  const existing = inflight.get(refreshToken);
  if (existing) return existing;
  const p = backend("/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
    .then(async (r) => (r.ok ? ((await r.json()) as Tokens) : null))
    .catch(() => null);
  inflight.set(refreshToken, p);
  setTimeout(() => inflight.delete(refreshToken), 10_000);
  return p;
}

export type Session =
  | { state: "ok"; user: User }
  | { state: "needs-refresh" }
  | { state: "anonymous" }
  | { state: "error" };

/** Used by server components and layouts to know who is looking at the page. */
export const getSession = cache(async (): Promise<Session> => {
  const jar = await cookies();
  const access = jar.get(ACCESS_COOKIE)?.value;
  if (!access) {
    return jar.get(REFRESH_COOKIE) ? { state: "needs-refresh" } : { state: "anonymous" };
  }
  try {
    const r = await backend("/auth/me", { headers: { Authorization: `Bearer ${access}` } });
    if (r.ok) return { state: "ok", user: (await r.json()) as User };
    if (r.status === 401) {
      return jar.get(REFRESH_COOKIE) ? { state: "needs-refresh" } : { state: "anonymous" };
    }
    return { state: "error" };
  } catch {
    return { state: "error" }; // backend unreachable
  }
});

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
