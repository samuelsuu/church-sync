/**
 * Single source of truth for auth-related configuration: the API base,
 * the session-cookie convention, route lists, and redirect targets.
 *
 * Dependency-free so it can be imported anywhere — client components, the
 * Zustand store, and the edge `proxy.ts` (Next.js 16's renamed middleware).
 */

/* -------------------------------------------------------------------------- */
/*  API                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Base path the API client prepends to every request.
 *
 * Default `""` → same-origin `/api/*`, which `next.config.ts` rewrites to the
 * real backend. This keeps requests same-origin (no CORS) and lets the
 * backend's httpOnly cookies flow normally. Override with `NEXT_PUBLIC_API_URL`
 * only if you instead call a CORS-enabled backend directly.
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/* -------------------------------------------------------------------------- */
/*  Session cookies                                                           */
/* -------------------------------------------------------------------------- */

/**
 * The backend uses Supabase Auth (`@supabase/ssr`), which stores the session
 * in httpOnly cookies prefixed `sb-`. They are set/cleared by the backend and
 * never read by JavaScript — `proxy.ts` only checks for their presence.
 */
export const SUPABASE_COOKIE_PREFIX = "sb-";

/* -------------------------------------------------------------------------- */
/*  Routes                                                                    */
/* -------------------------------------------------------------------------- */

export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",
} as const;

/** Public auth pages — an authenticated user is bounced away from these. */
export const AUTH_ROUTES: readonly string[] = [
  ROUTES.signIn,
  ROUTES.signUp,
  ROUTES.forgotPassword,
];

/** Route prefixes that require an authenticated session. */
export const PROTECTED_PREFIXES: readonly string[] = [
  "/dashboard",
  "/members",
  "/donations",
  "/attendance",
  "/events",
  "/sermons",
  "/departments",
  "/notifications",
  "/reports",
  "/settings",
];

/** Where to send a user after a successful login/registration. */
export const DEFAULT_AUTHENTICATED_ROUTE = ROUTES.dashboard;

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Ensures a post-login redirect target is a safe, same-origin path. */
export function safeRedirect(target: string | null | undefined): string {
  if (!target) return DEFAULT_AUTHENTICATED_ROUTE;
  // Reject protocol-relative (`//evil.com`) and absolute URLs — open-redirect guard.
  if (!target.startsWith("/") || target.startsWith("//")) {
    return DEFAULT_AUTHENTICATED_ROUTE;
  }
  return target;
}
