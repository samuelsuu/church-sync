"use client";

/**
 * Permission helpers derived from the current user's role.
 *
 * Use this for conditional UI only. The backend authorizes every request
 * independently — see the security note in `lib/rbac.ts`.
 */

import { useMemo } from "react";
import { useAuthStore } from "@/store/auth-store";
import { permissionsForRole, type Permission } from "@/lib/rbac";
import type { Role } from "@/types/auth";

export interface PermissionsApi {
  /** The current role, or `null` when unauthenticated. */
  role: Role | null;
  /** Every permission granted to the current role. */
  permissions: readonly Permission[];
  /** True if the role has the given permission. */
  can: (permission: Permission) => boolean;
  /** True if the role has at least one of the permissions. */
  canAny: (...permissions: Permission[]) => boolean;
  /** True if the role has all of the permissions. */
  canAll: (...permissions: Permission[]) => boolean;
  /** True if the current role is one of the given roles. */
  isRole: (...roles: Role[]) => boolean;
}

export function usePermissions(): PermissionsApi {
  const role = useAuthStore((s) => s.user?.role ?? null);

  return useMemo<PermissionsApi>(() => {
    const permissions = role ? permissionsForRole(role) : [];
    const granted = new Set(permissions);

    return {
      role,
      permissions,
      can: (permission) => granted.has(permission),
      canAny: (...list) => list.some((p) => granted.has(p)),
      canAll: (...list) => list.every((p) => granted.has(p)),
      isRole: (...roles) => role !== null && roles.includes(role),
    };
  }, [role]);
}
