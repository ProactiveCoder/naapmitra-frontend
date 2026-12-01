import { NextRequest, NextResponse } from "next/server";
import { backend, setAuthCookies, type Tokens } from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  const json = { "Content-Type": "application/json" };
  let r: Response;
  try {
    r = await backend("/auth/register", {
      method: "POST",
      headers: json,
      body: JSON.stringify({ name, email, password }),
    });
  } catch {
    return NextResponse.json({ detail: "Cannot reach the server. Try again shortly." }, { status: 502 });
  }
  if (!r.ok) return new NextResponse(await r.text(), { status: r.status, headers: json });

  // Sign the new user straight in
  const login = await backend("/auth/login", {
    method: "POST",
    headers: json,
    body: JSON.stringify({ email, password }),
  });
  if (!login.ok) return new NextResponse(await login.text(), { status: login.status, headers: json });
  const tokens = (await login.json()) as Tokens;
  const me = await backend("/auth/me", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
  const res = NextResponse.json({ user: await me.json() }, { status: 201 });
  setAuthCookies(res, tokens);
  return res;
}
