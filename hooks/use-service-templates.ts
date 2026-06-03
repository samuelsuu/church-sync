"use client";

/**
 * `useServiceTemplates` — every recurring service template for the church,
 * with `refetch`. Templates aren't paginated, so this is a simple list hook.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { serviceTemplatesService } from "@/services/service-templates-service";
import { getErrorMessage } from "@/lib/errors";
import type { ServiceTemplate } from "@/types/service-templates";

export interface UseServiceTemplatesResult {
  templates: ServiceTemplate[];
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useServiceTemplates(): UseServiceTemplatesResult {
  const [templates, setTemplates] = useState<ServiceTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reqId = useRef(0);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    if (hasData.current) setIsRefetching(true);
    else setIsLoading(true);
    setError(null);
    try {
      const result = await serviceTemplatesService.list();
      if (id !== reqId.current) return;
      setTemplates(result);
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
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { templates, isLoading, isRefetching, error, refetch: load };
}
