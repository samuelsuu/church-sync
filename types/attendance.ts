/**
 * Attendance domain types — mirror the `churchsync-api` attendance endpoints
 * (`/api/attendance`). An attendance record ties a member to a service with
 * a status; list responses embed lightweight `member` and `service` summaries.
 */

import type { Paginated, SortOrder } from "@/types/pagination";

export type { Paginated };

/* -------------------------------------------------------------------------- */
/*  Status                                                                    */
/* -------------------------------------------------------------------------- */

export const ATTENDANCE_STATUSES = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "FIRST_TIMER",
] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

/* -------------------------------------------------------------------------- */
/*  Entity                                                                    */
/* -------------------------------------------------------------------------- */

/** The member summary embedded in an attendance record. */
export interface AttendanceMember {
  id: string;
  firstName: string;
  lastName: string;
}

/** The service summary embedded in an attendance record. */
export interface AttendanceServiceSummary {
  id: string;
  title: string;
  serviceType: string;
  serviceDate: string;
}

/** An attendance record, as returned by `/api/attendance`. */
export interface AttendanceRecord {
  id: string;
  churchId: string;
  serviceId: string;
  memberId: string;
  /** An `AttendanceStatus` in practice; typed loosely for forward-compat. */
  attendanceStatus: string;
  /** ISO datetime, or null when not captured. */
  checkInTime: string | null;
  notes: string | null;
  createdById: string;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  member: AttendanceMember | null;
  service: AttendanceServiceSummary | null;
}

/* -------------------------------------------------------------------------- */
/*  List query                                                                */
/* -------------------------------------------------------------------------- */

/** Query parameters accepted by `GET /api/attendance`. */
export interface AttendanceListParams {
  page?: number;
  limit?: number;
  serviceId?: string;
  memberId?: string;
  attendanceStatus?: AttendanceStatus;
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

/* -------------------------------------------------------------------------- */
/*  Write payloads                                                            */
/* -------------------------------------------------------------------------- */

/** `POST /api/attendance/check-in` body. */
export interface CheckInPayload {
  serviceId: string;
  memberId: string;
  attendanceStatus: string;
  /** ISO datetime; omit to let the backend stamp "now". */
  checkInTime?: string;
  notes?: string;
}

/** `PATCH /api/attendance/{id}` body — member & service are not re-assignable. */
export interface UpdateAttendancePayload {
  attendanceStatus?: string;
  checkInTime?: string;
  notes?: string;
}

/* -------------------------------------------------------------------------- */
/*  Analytics                                                                 */
/* -------------------------------------------------------------------------- */

/** Per-service figures — ordered by date, this array is also the trend series. */
export interface ServiceAttendanceStat {
  id: string;
  title: string;
  serviceType: string;
  serviceDate: string;
  present: number;
  absent: number;
  late: number;
  firstTimers: number;
  total: number;
}

/** `GET /api/attendance/analytics` response. */
export interface AttendanceAnalytics {
  range: { from: string; to: string };
  totals: {
    services: number;
    totalRecords: number;
    present: number;
    absent: number;
    late: number;
    firstTimers: number;
  };
  byStatus: Record<string, number>;
  services: ServiceAttendanceStat[];
}

/** Date range for the analytics query (ISO datetimes). */
export interface AnalyticsRange {
  from?: string;
  to?: string;
}
