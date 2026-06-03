"use client";

/**
 * `useDepartmentOptions` — the church's departments as a flat `{ id, name }`
 * list, for populating department dropdowns (member form, member filter).
 *
 * Fetches once on mount and sorts alphabetically.
 */

import { useEffect, useState } from "react";
import { departmentsService } from "@/services/departments-service";

export interface DepartmentOption {
  id: string;
  name: string;
}

export interface UseDepartmentOptionsResult {
  departments: DepartmentOption[];
  isLoading: boolean;
}

export function useDepartmentOptions(): UseDepartmentOptionsResult {
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    departmentsService
      .list({ limit: 100 })
      .then((p) => {
        if (cancelled) return;
        setDepartments(
          p.items
            .map((d) => ({ id: d.id, name: d.name }))
            .sort((a, b) => a.name.localeCompare(b.name)),
        );
      })
      .catch(() => {
        if (!cancelled) setDepartments([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { departments, isLoading };
}
