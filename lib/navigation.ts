/**
 * Church-aware, role-filtered navigation config.
 *
 * Each item declares the `permission` required to see it. The sidebar renders
 * only items the current role can access, and `RouteGuard` reuses the same
 * map to block direct URL access to pages a role shouldn't reach.
 */

import {
  BellRing,
  Building2,
  CalendarClock,
  CalendarDays,
  HandCoins,
  LayoutDashboard,
  Mic2,
  PieChart,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/rbac";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Permission required to see this item and visit the route. */
  permission: Permission;
  /** Tailwind gradient classes for the icon tile. */
  color: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    permission: "dashboard:view",
    color: "from-indigo-500 to-violet-600",
  },
  {
    label: "Members",
    href: "/members",
    icon: Users,
    permission: "members:view",
    color: "from-sky-500 to-cyan-500",
  },
  {
    label: "Donations",
    href: "/donations",
    icon: HandCoins,
    permission: "donations:view",
    color: "from-amber-500 to-orange-500",
  },
  {
    label: "Attendance",
    href: "/attendance",
    icon: CalendarClock,
    permission: "attendance:view",
    color: "from-emerald-500 to-teal-500",
  },
  {
    label: "Events",
    href: "/events",
    icon: CalendarDays,
    permission: "events:view",
    color: "from-rose-500 to-pink-500",
  },
  {
    label: "Sermons",
    href: "/sermons",
    icon: Mic2,
    permission: "sermons:view",
    color: "from-fuchsia-500 to-purple-600",
  },
  {
    label: "Departments",
    href: "/departments",
    icon: Building2,
    permission: "departments:view",
    color: "from-blue-500 to-indigo-500",
  },
  {
    label: "Reports",
    href: "/reports",
    icon: PieChart,
    permission: "reports:view",
    color: "from-violet-500 to-indigo-500",
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: BellRing,
    permission: "notifications:view",
    color: "from-yellow-500 to-amber-600",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    permission: "settings:view",
    color: "from-slate-500 to-slate-700",
  },
] as const;

/**
 * Resolves the permission required for a given pathname, matching the most
 * specific nav route first (so `/members/123` inherits `/members`).
 * Returns `null` for routes with no permission requirement (e.g. `/`).
 */
export function requiredPermissionForPath(
  pathname: string,
): Permission | null {
  const match = [...NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
  return match?.permission ?? null;
}
