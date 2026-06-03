"use client";

/**
 * Church-aware, role-filtered sidebar.
 *
 * The nav list comes from `NAV_ITEMS`; each entry is shown only if the
 * current role holds its `permission`. The workspace header reflects the
 * church the signed-in user belongs to.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/navigation";
import { ROUTES } from "@/lib/auth-config";
import { ROLE_META } from "@/lib/rbac";
import { usePermissions } from "@/hooks/use-permissions";
import { useCurrentChurch } from "@/hooks/use-current-church";

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { can, role } = usePermissions();
  const church = useCurrentChurch();

  // Role-based navigation: only items the current role may access.
  const visibleNav = NAV_ITEMS.filter((item) => can(item.permission));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface/85 backdrop-blur-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href={ROUTES.dashboard} className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-[0_8px_24px_-8px_rgb(124_92_255_/_0.55)] transition-transform group-hover:scale-105">
              <Sparkles className="relative h-4.5 w-4.5 text-white drop-shadow" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-amber-400 cs-pulse" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight">
                Church<span className="cs-gradient-text font-bold">Sync</span>
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Ministry OS
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Church workspace identity — every signed-in user belongs to one. */}
        {church && (
          <div className="px-3 pt-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-gradient-to-br from-primary-soft/60 to-surface-muted px-3 py-2.5">
              {church.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={church.logoUrl}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white shadow-soft">
                  {initials(church.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {church.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {role ? ROLE_META[role].label : "Workspace"}
                </p>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto p-3">
          <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Main
          </p>
          <ul className="space-y-0.5">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === ROUTES.dashboard
                  ? pathname === ROUTES.dashboard
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-all",
                      active
                        ? "bg-gradient-to-r from-primary-soft to-transparent text-foreground"
                        : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-chart-4" />
                    )}
                    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                      <span
                        className={cn(
                          "absolute inset-0 rounded-lg bg-gradient-to-br shadow-soft transition-opacity",
                          item.color,
                          active
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100",
                        )}
                      />
                      <span
                        className={cn(
                          "absolute inset-0 rounded-lg bg-surface-muted transition-opacity",
                          active
                            ? "opacity-0"
                            : "opacity-100 group-hover:opacity-0",
                        )}
                      />
                      <Icon
                        className={cn(
                          "relative h-4 w-4 transition-colors",
                          active
                            ? "text-white"
                            : "text-muted-foreground group-hover:text-white",
                        )}
                      />
                    </span>
                    <span className="flex-1">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border p-4">
          <p className="text-[11px] text-muted-foreground">
            Need help getting set up?{" "}
            <a
              href="#"
              className="font-medium text-primary transition-colors hover:underline"
            >
              View the guide
            </a>
          </p>
        </div>
      </aside>
    </>
  );
}
