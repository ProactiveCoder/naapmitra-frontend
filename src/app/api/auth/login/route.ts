import { NextRequest, NextResponse } from "next/server";
import { backend, setAuthCookies, type Tokens } from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  const body = await req.text();
  let r: Response;
  try {
    r = await backend("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
  } catch {
    return NextResponse.json({ detail: "Cannot reach the server. Try again shortly." }, { status: 502 });
  }
  if (!r.ok) {
    return new NextResponse(await r.text(), {
      status: r.status,
      headers: { "Content-Type": "application/json" },
    });
  }
  const tokens = (await r.json()) as Tokens;
  const me = await backend("/auth/me", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
  const res = NextResponse.json({ user: await me.json() });
  setAuthCookies(res, tokens);
  return res;
}
