/** Barrel export for hooks — import from `@/hooks`. */

export { useAuth } from "./use-auth";
export { useCurrentUser } from "./use-current-user";
export { useCurrentChurch } from "./use-current-church";
export { usePermissions, type PermissionsApi } from "./use-permissions";
export { useRequireAuth, type RequireAuthState } from "./use-require-auth";
export { useDebouncedValue } from "./use-debounced-value";
export {
  useMembers,
  useMemberStats,
  type UseMembersResult,
  type MemberStats,
  type UseMemberStatsResult,
} from "./use-members";
export { useServices, type UseServicesResult } from "./use-services";
export {
  useServiceTemplates,
  type UseServiceTemplatesResult,
} from "./use-service-templates";
export {
  useDepartments,
  useDepartmentMembers,
  type UseDepartmentsResult,
  type UseDepartmentMembersResult,
} from "./use-departments";
export {
  useDepartmentOptions,
  type DepartmentOption,
  type UseDepartmentOptionsResult,
} from "./use-department-options";
export {
  useAttendance,
  useAttendanceAnalytics,
  type UseAttendanceResult,
  type UseAttendanceAnalyticsResult,
} from "./use-attendance";
