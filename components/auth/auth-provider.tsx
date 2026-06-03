"use client";

/**
 * AuthProvider — bootstraps the auth system once, at the app root.
 *
 * Responsibilities:
 *   1. Register the API client's "session expired" handler so an
 *      unrecoverable 401 cleanly logs the user out + redirects.
 *   2. Hydrate the session on first load by validating the httpOnly cookie
 *      against `/api/auth/me` (restoring the user + church workspace).
 *
 * It renders children immediately — it does NOT block the whole app. Public
 * pages (marketing, auth) stay instant; protected pages wait on `RouteGuard`.
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { setSessionExpiredHandler } from "@/lib/api-client";
import { ROUTES } from "@/lib/auth-config";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  React.useEffect(() => {
    // 1. Wire the global session-expiry handler used by the API client.
    setSessionExpiredHandler(() => {
      useAuthStore.getState().reset();
      toast.error("Your session has expired. Please sign in again.");
      router.replace(ROUTES.signIn);
    });

    // 2. Restore the session from the httpOnly cookie (runs once per load).
    void useAuthStore.getState().hydrateSession();
  }, [router]);

  return <>{children}</>;
}
