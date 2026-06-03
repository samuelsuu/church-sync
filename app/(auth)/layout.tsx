"use client";

/**
 * Layout for the `(auth)` route group (sign-in, sign-up, forgot-password).
 *
 * Route groups in parentheses do NOT affect the URL — `/sign-in` stays
 * `/sign-in`. This grouping just lets auth pages share behavior.
 *
 * Guard: if a session is already active, bounce to the dashboard. The edge
 * `proxy.ts` handles this first; this is the client-side backstop for when
 * the store becomes authenticated while an auth page is mounted.
 */

import * as React from "react";
import { useAuthStore } from "@/store/auth-store";
import { DEFAULT_AUTHENTICATED_ROUTE } from "@/lib/auth-config";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const status = useAuthStore((s) => s.status);

  React.useEffect(() => {
    if (status === "authenticated") {
      // Hard navigation — NOT router.replace. A soft navigation would replay
      // the stale logged-out prefetch of /dashboard (cached by Next as a
      // redirect back here). A full load re-runs `proxy.ts` with the session
      // cookie present and rebuilds the router cache.
      window.location.replace(DEFAULT_AUTHENTICATED_ROUTE);
    }
  }, [status]);

  return <>{children}</>;
}
