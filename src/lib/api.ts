/** Browser-side API client. Talks to /api/proxy, which adds the auth header from httpOnly cookies. */

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/** FastAPI returns `detail` as a string, a list of field errors, or an object. Make it readable. */
function readDetail(data: unknown, fallback: string): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e: { loc?: (string | number)[]; msg?: string }) => {
        const field = e.loc?.filter((p) => p !== "body").join(" → ");
        const msg = (e.msg ?? "Invalid value").replace(/^Value error, /, "");
        return field ? `${field}: ${msg}` : msg;
      })
      .join("\n");
  }
  if (detail && typeof detail === "object" && "message" in detail) {
    return String((detail as { message: unknown }).message);
  }
  return fallback;
}

// One refresh at a time: the backend treats a re-used refresh token as theft and ends all sessions.
let refreshing: Promise<boolean> | null = null;
function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    refreshing = fetch("/api/auth/refresh", { method: "POST" })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

type Query = Record<string, string | number | boolean | null | undefined>;
interface Options { method?: string; body?: unknown; query?: Query }

function toUrl(path: string, query?: Query) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return `/api/proxy${path}${qs ? `?${qs}` : ""}`;
}

async function send(path: string, { method = "GET", body, query }: Options) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  return fetch(toUrl(path, query), {
    method,
    headers: body !== undefined && !isFormData ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });
}

export async function api<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  let res = await send(path, opts);

  if (res.status === 401 && (await refreshSession())) res = await send(path, opts);
  if (res.status === 401) {
    if (typeof window !== "undefined") {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  }

  const text = res.status === 204 ? "" : await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON error body */ }

  if (!res.ok) throw new ApiError(res.status, readDetail(data, `Request failed (${res.status})`), data);
  return data as T;
}

/** Login / register / logout go to dedicated routes that manage the cookies. */
export async function authRequest<T>(
  path: "login" | "register" | "change-password",
  body: unknown,
): Promise<T> {
  const res = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, readDetail(data, "Something went wrong. Try again."), data);
  return data as T;
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
  window.location.href = "/login";
}
