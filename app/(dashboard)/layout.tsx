/**
 * Layout for the `(dashboard)` route group — every authenticated page.
 *
 * Protection is layered:
 *   1. `proxy.ts`            — edge redirect for cookie-less guests.
 *   2. `RouteGuard`          — waits for session hydration, redirects guests,
 *                              shows the loading screen.
 *   3. `RoutePermissionGuard`— blocks pages the current role can't access,
 *                              even via a typed-in URL.
 *
 * `RouteGuard` wraps the shell so guests never see the sidebar; the
 * permission guard sits *inside* the shell so an "access denied" screen still
 * has navigation to escape with.
 */

import type { ReactNode } from "react";
import {
  RouteGuard,
  RoutePermissionGuard,
} from "@/components/auth/route-guard";
import { DashboardShell } from "@/components/layout/shell";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RouteGuard>
      <DashboardShell>
        <RoutePermissionGuard>{children}</RoutePermissionGuard>
      </DashboardShell>
    </RouteGuard>
  );
}
