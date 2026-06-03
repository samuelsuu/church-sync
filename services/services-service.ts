/**
 * Services service — read access to generated service occurrences.
 *
 * Services are not created/edited/deleted directly: they are materialised
 * from recurring templates (`service-templates-service`) and the nightly
 * cron. `/api/services` exposes only list + detail.
 */

import { apiClient } from "@/lib/api-client";
import { normalizeList } from "@/lib/pagination";
import type {
  Paginated,
  Service,
  ServiceListParams,
} from "@/types/services";

/** Serializes list params into a query string, skipping empty values. */
function buildQuery(params: ServiceListParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const servicesService = {
  /**
   * `GET /api/services` — a paginated page of generated service occurrences
   * in the caller's church.
   */
  async list(params: ServiceListParams = {}): Promise<Paginated<Service>> {
    const raw = await apiClient.get<unknown>(
      `/api/services${buildQuery(params)}`,
    );
    return normalizeList<Service>(raw, {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
  },

  /** `GET /api/services/{id}` — a single service occurrence by id. */
  getById(id: string): Promise<Service> {
    return apiClient.get<Service>(`/api/services/${encodeURIComponent(id)}`);
  },
};
