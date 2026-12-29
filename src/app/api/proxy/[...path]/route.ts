import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, API_PREFIX, BACKEND_URL } from "@/lib/config";

/**
 * Browser -> /api/proxy/<backend path> -> FastAPI.
 * Tokens live in httpOnly cookies, so JavaScript in the page never touches them.
 * The proxy adds the Authorization header and also avoids CORS entirely.
 */
type Ctx = { params: Promise<{ path: string[] }> };

async function handler(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  const joined = path.join("/");

  // Auth endpoints have dedicated routes that manage the cookies; only /auth/me passes through.
  if (joined.startsWith("auth/") && joined !== "auth/me") {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }

  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  if (!access) return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });

  const headers = new Headers({ Authorization: `Bearer ${access}` });
  const type = req.headers.get("content-type");
  if (type) headers.set("Content-Type", type);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  try {
    const upstream = await fetch(
      `${BACKEND_URL}${API_PREFIX}/${joined}${req.nextUrl.search}`,
      { method: req.method, headers, body: hasBody ? await req.arrayBuffer() : undefined, cache: "no-store" },
    );
    if (upstream.status === 204) return new NextResponse(null, { status: 204 });
    return new NextResponse(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return NextResponse.json({ detail: "Cannot reach the server. Try again shortly." }, { status: 502 });
  }
}

export { handler as GET, handler as POST, handler as PATCH, handler as PUT, handler as DELETE };
