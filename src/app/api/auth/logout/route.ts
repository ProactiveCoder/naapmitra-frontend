import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE } from "@/lib/config";
import { backend, clearAuthCookies } from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  if (refresh) {
    // Revoke on the backend too; ignore failures so the user can always sign out locally.
    await backend("/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    }).catch(() => null);
  }
  const res = new NextResponse(null, { status: 204 });
  clearAuthCookies(res);
  return res;
}
