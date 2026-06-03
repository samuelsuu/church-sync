/**
 * Role-Based Access Control (RBAC).
 *
 * SECURITY NOTE
 * -------------
 * Everything here drives *UI* decisions only — which nav links, buttons, and
 * pages a user sees. It is a UX convenience, not a security boundary. The
 * backend independently authorizes every request; a user who forges a role
 * in devtools gains nothing because the API re-checks permissions server-side.
 */

import type { Role } from "@/types/auth";

/* -------------------------------------------------------------------------- */
/*  Permissions                                                               */
/* -------------------------------------------------------------------------- */

/** Granular capabilities. `:view` gates read access, `:manage` gates writes. */
export const PERMISSIONS = [
  "dashboard:view",
  "members:view",
  "members:manage",
  "donations:view",
  "donations:manage",
  "attendance:view",
  "attendance:manage",
  "events:view",
  "events:manage",
  "sermons:view",
  "sermons:manage",
  "departments:view",
  "departments:manage",
  "reports:view",
  "notifications:view",
  "settings:view",
  "settings:manage",
  "workspace:manage",
  "team:manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

/* -------------------------------------------------------------------------- */
/*  Role → permission matrix                                                  */
/* -------------------------------------------------------------------------- */

const ALL_PERMISSIONS: readonly Permission[] = PERMISSIONS;

/**
 * Every permission a role is granted. Permissions are listed explicitly
 * (no implicit `manage ⇒ view`) so the matrix is auditable at a glance.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  // Platform owner — full access across the workspace.
  SUPER_ADMIN: ALL_PERMISSIONS,

  // Church administrator — full access to their own workspace.
  ADMIN: ALL_PERMISSIONS,

  // Pastoral staff — full ministry access, read-only finances, no billing/team.
  PASTOR: [
    "dashboard:view",
    "members:view",
    "members:manage",
    "attendance:view",
    "attendance:manage",
    "events:view",
    "events:manage",
    "sermons:view",
    "sermons:manage",
    "departments:view",
    "departments:manage",
    "donations:view",
    "reports:view",
    "notifications:view",
    "settings:view",
  ],

  // Finance staff — scoped to giving & reporting only.
  ACCOUNTANT: [
    "dashboard:view",
    "donations:view",
    "donations:manage",
    "reports:view",
    "notifications:view",
  ],

  // Regular member — limited self-service view.
  MEMBER: [
    "dashboard:view",
    "events:view",
    "sermons:view",
    "notifications:view",
  ],
};

/* -------------------------------------------------------------------------- */
/*  Display metadata                                                          */
/* -------------------------------------------------------------------------- */

export const ROLE_META: Record<
  Role,
  { label: string; description: string; badge: string }
> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    description: "Full platform access",
    badge: "bg-primary-soft text-primary",
  },
  ADMIN: {
    label: "Administrator",
    description: "Manages the whole workspace",
    badge: "bg-primary-soft text-primary",
  },
  PASTOR: {
    label: "Pastor",
    description: "Ministry & congregation access",
    badge: "bg-info-soft text-info",
  },
  ACCOUNTANT: {
    label: "Accountant",
    description: "Giving & financial reporting",
    badge: "bg-success-soft text-success",
  },
  MEMBER: {
    label: "Member",
    description: "Standard member access",
    badge: "bg-surface-muted text-muted-foreground",
  },
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

export function permissionsForRole(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return permissionsForRole(role).includes(permission);
}

export function hasAnyPermission(
  role: Role,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(
  role: Role,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((p) => hasPermission(role, p));
}
