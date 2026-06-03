"use client";

/**
 * Data hooks for the attendance feature.
 *
 *   • `useAttendance`          — a paginated/filtered page of records.
 *   • `useAttendanceAnalytics` — the aggregate figures for a date range.
 *
 * Both are self-contained (no React Query) and guard against a slow response
 * overwriting a newer one.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { attendanceService } from "@/services/attendance-service";
import { getErrorMessage } from "@/lib/errors";
import type {
  AnalyticsRange,
  AttendanceAnalytics,
  AttendanceListParams,
  AttendanceRecord,
  Paginated,
} from "@/types/attendance";

/* -------------------------------------------------------------------------- */
/*  useAttendance                                                             */
/* -------------------------------------------------------------------------- */

export interface UseAttendanceResult {
  page: Paginated<AttendanceRecord> | null;
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAttendance(
  params: AttendanceListParams,
): UseAttendanceResult {
  const [page, setPage] = useState<Paginated<AttendanceRecord> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const key = JSON.stringify(params);
  const reqId = useRef(0);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    if (hasData.current) setIsRefetching(true);
    else setIsLoading(true);
    setError(null);
    try {
      const result = await attendanceService.list(JSON.parse(key));
      if (id !== reqId.current) return;
      setPage(result);
      hasData.current = true;
    } catch (err) {
      if (id !== reqId.current) return;
      setError(getErrorMessage(err));
    } finally {
      if (id === reqId.current) {
        setIsLoading(false);
        setIsRefetching(false);
      }
    }
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { page, isLoading, isRefetching, error, refetch: load };
}

/* -------------------------------------------------------------------------- */
/*  useAttendanceAnalytics                                                    */
/* -------------------------------------------------------------------------- */

export interface UseAttendanceAnalyticsResult {
  data: AttendanceAnalytics | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAttendanceAnalytics(
  range: AnalyticsRange = {},
): UseAttendanceAnalyticsResult {
  const [data, setData] = useState<AttendanceAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const key = JSON.stringify(range);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await attendanceService.analytics(JSON.parse(key));
      if (id !== reqId.current) return;
      setData(result);
    } catch (err) {
      if (id !== reqId.current) return;
      setError(getErrorMessage(err));
    } finally {
      if (id === reqId.current) setIsLoading(false);
    }
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, isLoading, error, refetch: load };
}
