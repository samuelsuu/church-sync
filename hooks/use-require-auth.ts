"use client";

/**
 * Client-side route protection hook.
 *
 * Redirects to the sign-in page once it is certain there is no session,
 * preserving the attempted URL as a `?redirect=` param. This is the
 * defense-in-depth layer that complements the edge `proxy.ts` check.
 */

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { ROUTES } from "@/lib/auth-config";
import type { AuthStatus, User } from "@/types/auth";

export interface RequireAuthState {
  user: User | null;
  status: AuthStatus;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useRequireAuth(): RequireAuthState {
  const router = useRouter();
  const pathname = usePathname();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (status === "unauthenticated") {
      const redirect = encodeURIComponent(pathname);
      router.replace(`${ROUTES.signIn}?redirect=${redirect}`);
    }
  }, [status, pathname, router]);

  return {
    user,
    status,
    isLoading: status === "idle" || status === "loading",
    isAuthenticated: status === "authenticated",
  };
}
