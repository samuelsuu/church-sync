"use client";

/**
 * Topbar — church-aware header with search, notifications, and the profile
 * menu. The profile menu surfaces the real signed-in user, their role, and
 * the working sign-out action.
 */

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bell,
  Command,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Wallet,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Avatar } from "@/components/ui/avatar";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { relativeTime } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/navigation";
import { ROLE_META } from "@/lib/rbac";
import { ROUTES } from "@/lib/auth-config";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/errors";

const NOTIFICATIONS = [
  {
    icon: Wallet,
    title: "Aaron Bekele gave $250.00",
    sub: "Tithe",
    color: "bg-success-soft text-success",
    at: new Date(Date.now() - 60_000),
    unread: true,
  },
  {
    icon: User,
    title: "5 new members joined this week",
    sub: "Pending welcome touchpoint",
    color: "bg-primary-soft text-primary",
    at: new Date(Date.now() - 1000 * 60 * 42),
    unread: true,
  },
  {
    icon: Sparkles,
    title: "Sunday Service report ready",
    sub: "Attendance up 7.4%",
    color: "bg-accent-soft text-accent-foreground dark:text-accent",
    at: new Date(Date.now() - 1000 * 60 * 60 * 5),
    unread: false,
  },
];

export function Topbar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { user, church, logout } = useAuth();
  const [signingOut, setSigningOut] = React.useState(false);

  const isDark = theme === "dark";
  const roleMeta = user ? ROLE_META[user.role] : null;

  const activeNav = NAV_ITEMS.find((item) =>
    item.href === ROUTES.dashboard
      ? pathname === ROUTES.dashboard
      : pathname.startsWith(item.href),
  );

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      toast.success("You've been signed out.");
      router.replace(ROUTES.signIn);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur-md sm:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden items-center gap-2 sm:flex">
        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          {church?.name ?? "Workspace"}
        </span>
        <span className="text-xs text-muted-foreground">
          / {activeNav?.label ?? "Dashboard"}
        </span>
      </div>

      <div className="relative ml-auto hidden flex-1 max-w-md md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search members, donations, events…"
          className="h-9 w-full rounded-xl border border-border bg-surface-muted/60 pl-9 pr-16 text-sm placeholder:text-muted-foreground/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary/40"
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          <Command className="h-3 w-3" />K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1 md:ml-2">
        <button
          type="button"
          onClick={toggle}
          className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        <button
          type="button"
          className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          aria-label="Help"
        >
          <HelpCircle className="h-4.5 w-4.5" />
        </button>

        <Dropdown>
          <DropdownTrigger asChild>
            <button
              type="button"
              className="relative rounded-xl p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-danger opacity-75 cs-pulse" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
              </span>
            </button>
          </DropdownTrigger>
          <DropdownContent className="w-[340px]">
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownLabel>Notifications</DropdownLabel>
              <button className="text-[11px] font-medium text-primary hover:underline">
                Mark all read
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {NOTIFICATIONS.map((notification, index) => {
                const Icon = notification.icon;
                return (
                  <button
                    key={index}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface-muted"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${notification.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {notification.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {notification.sub} · {relativeTime(notification.at)}
                      </p>
                    </div>
                    {notification.unread && (
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
            <DropdownSeparator />
            <DropdownItem
              className="justify-center text-primary"
              onSelect={() => router.push("/notifications")}
            >
              View all notifications
            </DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown>
          <DropdownTrigger asChild>
            <button
              type="button"
              className="ml-1 flex items-center gap-2 rounded-xl border border-border bg-surface px-1.5 py-1 transition-colors hover:bg-surface-muted"
            >
              <Avatar
                name={user?.fullName ?? "Member"}
                src={user?.avatarUrl ?? undefined}
                size="sm"
                status="online"
              />
              <div className="hidden text-left leading-tight sm:block">
                <p className="text-xs font-semibold">
                  {user?.fullName ?? "Member"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {roleMeta?.label ?? "Member"}
                </p>
              </div>
            </button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownLabel>
              {user?.fullName ?? "Member"} · {roleMeta?.label ?? "Member"}
            </DropdownLabel>
            <DropdownItem icon={User} onSelect={() => router.push("/settings")}>
              Profile
            </DropdownItem>
            <DropdownItem
              icon={Settings}
              onSelect={() => router.push("/settings")}
            >
              Settings
            </DropdownItem>
            <DropdownItem icon={HelpCircle}>Help &amp; support</DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              icon={LogOut}
              destructive
              disabled={signingOut}
              onSelect={handleSignOut}
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </div>
    </header>
  );
}
