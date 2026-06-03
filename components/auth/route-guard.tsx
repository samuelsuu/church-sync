"use client";

/**
 * Client-side route protection — the defense-in-depth layer that sits behind
 * the edge `proxy.ts` check.
 *
 *   • `RouteGuard`           — gates the whole dashboard on an authenticated
 *                              session. Shows a loading screen during
 *                              hydration and redirects guests to sign-in.
 *   • `RoutePermissionGuard` — gates an individual page on the role's
 *                              permission, so a user can't reach a page by
 *                              typing its URL even if it's hidden from nav.
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { requiredPermissionForPath } from "@/lib/navigation";
import { AuthLoadingScreen } from "./auth-loading-screen";
import { AccessDenied } from "./access-control";

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useRequireAuth();

  // Session check still resolving — hold everything behind the loader.
  if (isLoading) {
    return <AuthLoadingScreen label="Restoring your session…" />;
  }

  // No session — `useRequireAuth` is already redirecting to sign-in.
  if (!isAuthenticated) {
    return <AuthLoadingScreen label="Redirecting to sign in…" />;
  }

  return <>{children}</>;
}

export function RoutePermissionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { can } = usePermissions();

  const required = requiredPermissionForPath(pathname);
  if (required && !can(required)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}
