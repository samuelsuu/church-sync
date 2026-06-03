# ChurchSync — Frontend Auth Architecture

A production-grade, multi-tenant authentication frontend for the **ChurchSync**
church-management SaaS. Built with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS**, **Zustand**, **React Hook Form**, and **Zod**.

It consumes the existing **`churchsync-api`** backend (a headless,
Supabase-backed JSON API). Every authenticated user belongs to exactly one
**church workspace** (the tenant); navigation, branding, and data scoping all
flow from the active workspace.

---

## 1. Talking to the backend

The backend is a separate service (default `http://localhost:8080`) and sends
**no CORS headers**, so the browser cannot call it cross-origin. Instead,
`next.config.ts` **rewrites `/api/*` to the backend**:

```
Browser ──/api/auth/login──▶ Next frontend (same-origin) ──proxy──▶ localhost:8080
        ◀──── sb-* httpOnly cookies ────────────────────────────────────────────
```

Because the browser only ever talks to the frontend's own origin, there is no
CORS, and the backend's httpOnly Supabase session cookies (`sb-*`) are set and
sent transparently. Configure the backend origin with `BACKEND_API_URL`
(see `.env.example`).

### Backend endpoints consumed

| Method & path | Purpose |
|---|---|
| `POST /api/auth/register` | Create a church + first admin; opens a session. |
| `POST /api/auth/login` | Authenticate; returns `{ user, church }`. |
| `POST /api/auth/logout` | Clear the session cookies. |
| `POST /api/auth/refresh` | Rotate the access/refresh tokens. |
| `GET  /api/me` | Current `{ user, church }` — used for session restore. |

Every response is enveloped: `{ ok: true, data }` or
`{ ok: false, error: { code, details } }`. The API client unwraps `data` and
turns failures into a typed `ApiError`.

---

## 2. How auth works

Tokens live in **httpOnly `sb-*` cookies** set by the backend (Supabase Auth) —
never readable from JavaScript, so the scheme resists XSS token theft. The
frontend keeps only non-sensitive `{ user, church }` in memory (Zustand).

- **Login / Register** — RHF + Zod validate, the store calls the auth service,
  the backend sets cookies and returns the session. Registration returns only
  the new church slug, so the store follows up with `GET /api/me`.
- **Session persistence** — on every app load `AuthProvider` calls
  `GET /api/me`. The httpOnly cookie *is* the persistence layer; nothing is
  read from `localStorage`.
- **Token refresh** — the API client handles `401`s: it calls
  `/api/auth/refresh` once (concurrent requests share one refresh) and replays
  the request. If refresh fails, the session is cleared and the user is sent
  to sign-in.
- **Logout** — clears the cookies server-side; the store resets locally even
  if the request fails.

---

## 3. Route protection — three layers

| Layer | File | Role |
|------|------|------|
| Edge | `proxy.ts` | Optimistic `sb-*` cookie check; fast redirects. |
| Layout | `RouteGuard` | Waits for hydration, redirects guests, loading screen. |
| Page | `RoutePermissionGuard` | Blocks pages the role can't access — even via a typed URL. |

> `proxy.ts` is Next.js 16's renamed `middleware.ts`. It does a presence-only
> cookie check (it never verifies the token — that's `/api/me`'s job).

Protected prefixes: `/dashboard`, `/members`, `/donations`, `/attendance`,
`/events`, `/sermons`, `/departments`, `/reports`, `/notifications`,
`/settings`.

---

## 4. Role-based access (RBAC)

Roles: `SUPER_ADMIN`, `ADMIN`, `PASTOR`, `ACCOUNTANT`, `MEMBER`.

`lib/rbac.ts` holds the role → permission matrix. The sidebar shows only the
nav items a role can access; e.g. an **ACCOUNTANT** sees Dashboard, Donations,
and Reports — not Members, Events, or Settings.

```tsx
const { can, isRole } = usePermissions();
can("donations:manage");
<PermissionGate permission="reports:view"> … </PermissionGate>
<RoleGate roles={["ADMIN", "SUPER_ADMIN"]}> … </RoleGate>
```

> RBAC here drives **UI only** — never a security boundary. The backend
> authorizes every request independently.

---

## 5. Folder structure

```
app/
  (auth)/          sign-in, sign-up, forgot-password  + group layout
  (dashboard)/     dashboard, members, donations, …   + protected layout
  layout.tsx       root: ThemeProvider → AuthProvider → Toaster
components/
  auth/            provider, route-guard, gates, forms, loading screen
  layout/          shell, sidebar, topbar
  ui/              design-system primitives
hooks/             useAuth, useCurrentUser, useCurrentChurch,
                   usePermissions, useRequireAuth
store/             auth-store.ts (Zustand)
services/          auth-service.ts (endpoint layer)
validators/        auth.ts (Zod schemas)
lib/               api-client, rbac, navigation, auth-config, errors
types/             auth.ts (domain models + API envelopes)
proxy.ts           edge auth gate (Next.js 16 middleware)
next.config.ts     rewrites /api/* → the backend
```

---

## 6. Running it

The frontend needs the **backend running**:

```bash
# 1. Backend  (separate repo: churchsync-api)
cd ../churchSync-api && npm run dev      # → http://localhost:8080

# 2. Frontend (this repo)
npm install && npm run dev               # → http://localhost:3000
```

Then open `http://localhost:3000`:
- **Create a workspace** at `/sign-up` — you become its `ADMIN`.
- Or **sign in** at `/sign-in` with an existing account.

If the backend runs on a different origin, set `BACKEND_API_URL` in
`.env.local`.

---

## 7. Security checklist

- ✅ Tokens in httpOnly `sb-*` cookies — never in JS / `localStorage`.
- ✅ Same-origin proxy — no CORS surface, no cross-origin token handling.
- ✅ Session validated against the backend on every load (`/api/me`).
- ✅ `credentials: "include"` on all requests; no manual token handling.
- ✅ Frontend roles drive UI only — backend re-authorizes every request.
- ✅ Open-redirect guard on the post-login `?redirect=` param.
- ✅ Graceful expiry: refresh-and-retry, then clean redirect to sign-in.
