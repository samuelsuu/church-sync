"use client";

/**
 * Data hooks for the departments feature.
 *
 *   • `useDepartments`       — a paginated/searchable page of departments.
 *   • `useDepartmentMembers` — a department's member roster (paginated).
 *
 * Self-contained (no React Query), with a request-id guard so a slow
 * response can't overwrite a newer one.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { departmentsService } from "@/services/departments-service";
import { getErrorMessage } from "@/lib/errors";
import type {
  Department,
  DepartmentListParams,
  DepartmentMember,
  Paginated,
} from "@/types/departments";

/* -------------------------------------------------------------------------- */
/*  useDepartments                                                            */
/* -------------------------------------------------------------------------- */

export interface UseDepartmentsResult {
  page: Paginated<Department> | null;
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useDepartments(
  params: DepartmentListParams,
): UseDepartmentsResult {
  const [page, setPage] = useState<Paginated<Department> | null>(null);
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
      const result = await departmentsService.list(JSON.parse(key));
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
/*  useDepartmentMembers                                                      */
/* -------------------------------------------------------------------------- */

export interface UseDepartmentMembersResult {
  page: Paginated<DepartmentMember> | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * A department's member roster. Pass `departmentId: null` to stay idle (e.g.
 * while the members drawer is closed).
 */
export function useDepartmentMembers(
  departmentId: string | null,
  pageNum: number,
): UseDepartmentMembersResult {
  const [page, setPage] = useState<Paginated<DepartmentMember> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    if (!departmentId) return;
    const id = ++reqId.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await departmentsService.listMembers(departmentId, {
        page: pageNum,
        limit: 12,
      });
      if (id !== reqId.current) return;
      setPage(result);
    } catch (err) {
      if (id !== reqId.current) return;
      setError(getErrorMessage(err));
    } finally {
      if (id === reqId.current) setIsLoading(false);
    }
  }, [departmentId, pageNum]);

  useEffect(() => {
    if (!departmentId) {
      setPage(null);
      return;
    }
    void load();
  }, [departmentId, load]);

  return { page, isLoading, error, refetch: load };
}
