# Naapmitra web

Next.js 15 (App Router, TypeScript, Tailwind) frontend for the Naapmitra FastAPI backend.
One app for **users**, **merchants**, and **admins**. Customers manage profiles and measurements,
discover products, request tracked size recommendations, save wishlists, and submit self-reported
purchase and fit feedback. Merchants manage their product submissions. Admins maintain the catalog,
review product submissions, assign merchant access, and inspect audit events.

## Run it

```bash
npm install
cp .env.example .env.local     # BACKEND_URL defaults to http://127.0.0.1:8000
npm run dev                    # http://localhost:3000
```

Start the backend first (`uvicorn app.main:app --host 127.0.0.1 --port 8000`).
Use `127.0.0.1`, not `localhost`: Node resolves `localhost` to IPv6 and uvicorn listens on IPv4 by default.

**Making an admin.** Registration always creates a `user`. Promote an account in the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Then sign out and in again. Seed categories with the backend's `app/scripts/seed_categories.py`
(or add them in Admin → Categories) before building size charts.

## How auth works

```
Browser ──► /api/auth/*  (Next route handlers) ──► FastAPI /auth/*   sets httpOnly cookies
Browser ──► /api/proxy/* (Next route handler)  ──► FastAPI /api/v1/* adds  Authorization: Bearer
```

- Tokens are **httpOnly cookies**; page JavaScript never sees them (no XSS token theft).
- The proxy means **no CORS config** is needed on the backend, and `BACKEND_URL` stays server-side.
- Access token expired → client gets 401 → calls `/api/auth/refresh` **once** (shared promise) → retries.
  Server-rendered pages redirect through `/api/auth/session` which refreshes and returns to the same URL.
- Your backend revokes **every** session if a refresh token is reused, so refreshes are de-duplicated
  (`refreshOnce` in `src/lib/server/auth.ts`). That map is in-memory: with several server instances,
  use sticky sessions or move it to Redis.
- `middleware.ts` is only a cheap "has a session cookie" gate. Real checks happen in server layouts
  (`(app)/layout.tsx`, `(app)/admin/layout.tsx`), and the backend enforces roles on every call regardless.
- Set `COOKIE_SECURE=true` behind HTTPS.

## Structure

```
src/
  middleware.ts                 session gate + x-pathname header
  lib/
    api.ts                      browser client (refresh + retry, FastAPI error formatting)
    hooks.ts                    TanStack Query hooks, one per backend resource
    types.ts                    mirrors the Pydantic schemas
    measurements.ts             field bounds + allowed dimensions per category kind
    server/auth.ts              cookies, refreshOnce, getSession
  app/
    api/auth/*                  login, register, refresh, logout, session
    api/proxy/[...path]         authenticated pass-through to FastAPI
    (auth)/login, register
    (app)/products              product discovery and fit/purchase/feedback workflows
    (app)/wishlist, purchases, notifications, my-products/[id]/fit-summary
    (app)/admin/                catalog, CSV chart import, moderation, user access, audit log
  components/                   ui kit, shell, range-bar, chart-rows-editor, profile-form
```

## Notes

- Lists request `limit=200` (the backend maximum). Add pagination if a catalogue outgrows that.
- Size charts can only use the measurements allowed for their category kind; the editor mirrors the backend rule.
- Editing a chart's sizes may return it to draft on the backend; the UI shows whatever status the API returns.
- Purchase reports and fit-feedback aggregates are explicitly labeled self-reported, not verified orders or returns.
- Product recommendations use the tracked POST endpoint so fit feedback can reference the returned recommendation event.
- Merchants can view fit outcomes grouped by recommendation-engine and size-chart revisions; purchase review does not verify fit ratings.
