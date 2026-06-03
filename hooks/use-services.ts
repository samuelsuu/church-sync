"use client";

/**
 * `useServices` — a paginated/filtered page of church services, with
 * `refetch`. Self-contained (no React Query): `useState` + `useEffect`
 * against `services-service`, with a request-id guard so a slow response
 * can't overwrite a newer one.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { servicesService } from "@/services/services-service";
import { getErrorMessage } from "@/lib/errors";
import type { Paginated, Service, ServiceListParams } from "@/types/services";

export interface UseServicesResult {
  page: Paginated<Service> | null;
  isLoading: boolean;
  /** True on background refetches once data already exists. */
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useServices(params: ServiceListParams): UseServicesResult {
  const [page, setPage] = useState<Paginated<Service> | null>(null);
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
      const result = await servicesService.list(JSON.parse(key));
      if (id !== reqId.current) return; // superseded by a newer request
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
