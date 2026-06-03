/**
 * Attendance service — the only place that knows the `/api/attendance` URLs
 * and shapes. The data hooks and UI talk to *this*, never to `fetch` directly.
 */

import { apiClient } from "@/lib/api-client";
import { normalizeList } from "@/lib/pagination";
import type {
  AnalyticsRange,
  AttendanceAnalytics,
  AttendanceListParams,
  AttendanceRecord,
  CheckInPayload,
  Paginated,
  UpdateAttendancePayload,
} from "@/types/attendance";

/** Serializes query params into a string, skipping empty values. */
function buildQuery(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const attendanceService = {
  /**
   * `GET /api/attendance` — a paginated page of attendance records for the
   * caller's church, each with its `member` and `service` embedded. Any role
   * except MEMBER.
   */
  async list(
    params: AttendanceListParams = {},
  ): Promise<Paginated<AttendanceRecord>> {
    const raw = await apiClient.get<unknown>(
      `/api/attendance${buildQuery(params)}`,
    );
    return normalizeList<AttendanceRecord>(raw, {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
  },

  /** `GET /api/attendance/{id}` — a single attendance record. */
  getById(id: string): Promise<AttendanceRecord> {
    return apiClient.get<AttendanceRecord>(
      `/api/attendance/${encodeURIComponent(id)}`,
    );
  },

  /**
   * `POST /api/attendance/check-in` — record a member's attendance for a
   * service. A member cannot be checked in twice for the same service.
   * ADMIN tier or PASTOR.
   */
  checkIn(payload: CheckInPayload): Promise<AttendanceRecord> {
    return apiClient.post<AttendanceRecord>(
      "/api/attendance/check-in",
      payload,
    );
  },

  /** `PATCH /api/attendance/{id}` — update a record's status / time / notes. */
  update(
    id: string,
    payload: UpdateAttendancePayload,
  ): Promise<AttendanceRecord> {
    return apiClient.patch<AttendanceRecord>(
      `/api/attendance/${encodeURIComponent(id)}`,
      payload,
    );
  },

  /** `DELETE /api/attendance/{id}` — remove an attendance record. */
  remove(id: string): Promise<void> {
    return apiClient.delete<void>(
      `/api/attendance/${encodeURIComponent(id)}`,
    );
  },

  /**
   * `GET /api/attendance/analytics` — aggregate figures for a date range
   * (defaults to the last 90 days server-side): totals, a status breakdown,
   * and per-service stats that double as the trend series.
   */
  analytics(range: AnalyticsRange = {}): Promise<AttendanceAnalytics> {
    return apiClient.get<AttendanceAnalytics>(
      `/api/attendance/analytics${buildQuery(range)}`,
    );
  },
};
