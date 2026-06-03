/**
 * Shared display helpers for attendance statuses — keeps labels and badge
 * colors consistent across the check-in form, records table, and analytics.
 */

import { Badge, type BadgeProps } from "@/components/ui/badge";

export const STATUS_LABEL: Record<string, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  LATE: "Late",
  FIRST_TIMER: "First timer",
};

export const STATUS_VARIANT: Record<string, BadgeProps["variant"]> = {
  PRESENT: "success",
  ABSENT: "danger",
  LATE: "warning",
  FIRST_TIMER: "accent",
};

export function statusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

export function AttendanceStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={STATUS_VARIANT[status] ?? "default"}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {statusLabel(status)}
    </Badge>
  );
}
