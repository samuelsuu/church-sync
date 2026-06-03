"use client";

/**
 * DashboardShell — the authenticated app frame (sidebar + topbar + content).
 *
 * Rendered only by the `(dashboard)` layout, after `RouteGuard` has confirmed
 * a session, so child components can safely assume `user` / `church` exist.
 *
 * Owns the mobile sidebar open/close state and shares it between the Topbar's
 * menu button and the Sidebar drawer.
 */

import * as React from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
