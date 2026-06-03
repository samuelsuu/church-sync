/**
 * proxy.ts — Next.js 16's edge request gate (formerly `middleware.ts`).
 *
 * In Next.js 16 the `middleware` file convention was renamed to `proxy`; the
 * behavior is unchanged. There may be only one `proxy.ts` per project, and it
 * must live at the project root, alongside `app/`.
 *
 * Role here: a fast, OPTIMISTIC auth gate.
 *   • Guests are redirected away from protected routes before any protected
 *     UI is sent — no flash of dashboard content.
 *   • Authenticated users are redirected away from the auth pages.
 *
 * It only checks for the *presence* of a session cookie. It deliberately does
 * NOT verify the token — per Next.js guidance, proxy should not be the full
 * authorization solution. The authoritative check is `/api/auth/me`, with
 * `RouteGuard` as the in-app backstop.
 */

import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_AUTHENTICATED_ROUTE,
  isAuthRoute,
  isProtectedRoute,
  ROUTES,
  SUPABASE_COOKIE_PREFIX,
} from "@/lib/auth-config";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Optimistic check: does any Supabase (`sb-*`) session cookie exist? The
  // backend may chunk the token across several `sb-*` cookies, so a prefix
  // match is the robust signal.
  const hasSession = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith(SUPABASE_COOKIE_PREFIX));

  // Guest → protected route: send to sign-in, remembering the target.
  if (isProtectedRoute(pathname) && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = ROUTES.signIn;
    url.search = `?redirect=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // Authenticated → auth page: send to the dashboard.
  if (isAuthRoute(pathname) && hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = DEFAULT_AUTHENTICATED_ROUTE;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg$).*)"],
};
