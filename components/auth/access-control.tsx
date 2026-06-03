"use client";

/**
 * Declarative role/permission gates for conditional UI.
 *
 * Reminder: these only hide or show UI. They are not a security control —
 * the backend authorizes every request regardless of what the client renders.
 */

import * as React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { usePermissions } from "@/hooks/use-permissions";
import { ROLE_META, type Permission } from "@/lib/rbac";
import { ROUTES } from "@/lib/auth-config";
import type { Role } from "@/types/auth";

/* -------------------------------------------------------------------------- */
/*  PermissionGate                                                            */
/* -------------------------------------------------------------------------- */

interface PermissionGateProps {
  /** Render children only if the role has this single permission. */
  permission?: Permission;
  /** Render children if the role has ANY of these permissions. */
  anyOf?: Permission[];
  /** Render children only if the role has ALL of these permissions. */
  allOf?: Permission[];
  /** Optional UI shown when access is denied (defaults to nothing). */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGate({
  permission,
  anyOf,
  allOf,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { can, canAny, canAll } = usePermissions();

  const allowed =
    (permission ? can(permission) : true) &&
    (anyOf ? canAny(...anyOf) : true) &&
    (allOf ? canAll(...allOf) : true);

  return <>{allowed ? children : fallback}</>;
}

/* -------------------------------------------------------------------------- */
/*  RoleGate                                                                  */
/* -------------------------------------------------------------------------- */

interface RoleGateProps {
  roles: Role[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function RoleGate({ roles, fallback = null, children }: RoleGateProps) {
  const { isRole } = usePermissions();
  return <>{isRole(...roles) ? children : fallback}</>;
}

/* -------------------------------------------------------------------------- */
/*  AccessDenied                                                              */
/* -------------------------------------------------------------------------- */

/** Shown inside the dashboard when a role visits a page it cannot access. */
export function AccessDenied() {
  const { role } = usePermissions();
  const roleLabel = role ? ROLE_META[role].label : "your role";

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-xl font-semibold tracking-tight">
        Access restricted
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        This page isn&apos;t available to{" "}
        <span className="font-medium text-foreground">{roleLabel}</span>{" "}
        accounts. If you believe this is a mistake, contact a workspace
        administrator.
      </p>
      <Link
        href={ROUTES.dashboard}
        className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:brightness-110"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
