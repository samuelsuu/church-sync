/**
 * Service-templates service — recurring service definitions
 * (`/api/service-templates`).
 *
 * Templates aren't documented as paginated, so `list` returns a plain array;
 * it tolerates either a bare `data` array or a `{ templates: [...] }` wrapper.
 */

import { apiClient } from "@/lib/api-client";
import type {
  CreateServiceTemplatePayload,
  ServiceTemplate,
  UpdateServiceTemplatePayload,
} from "@/types/service-templates";

/** Extracts the templates array regardless of how `data` is shaped. */
function extractList(raw: unknown): ServiceTemplate[] {
  if (Array.isArray(raw)) return raw as ServiceTemplate[];
  if (raw && typeof raw === "object") {
    const arr = Object.values(raw as Record<string, unknown>).find(
      Array.isArray,
    );
    if (arr) return arr as ServiceTemplate[];
  }
  return [];
}

export const serviceTemplatesService = {
  /**
   * `GET /api/service-templates` — every recurring template in the caller's
   * church. Any role except MEMBER.
   */
  async list(): Promise<ServiceTemplate[]> {
    const raw = await apiClient.get<unknown>("/api/service-templates");
    return extractList(raw);
  },

  /**
   * `POST /api/service-templates` — create a recurring template. ADMIN tier
   * only. Upcoming service occurrences are generated immediately.
   */
  create(payload: CreateServiceTemplatePayload): Promise<ServiceTemplate> {
    return apiClient.post<ServiceTemplate>("/api/service-templates", payload);
  },

  /** `PATCH /api/service-templates/{id}` — update a template. ADMIN tier only. */
  update(
    id: string,
    payload: UpdateServiceTemplatePayload,
  ): Promise<ServiceTemplate> {
    return apiClient.patch<ServiceTemplate>(
      `/api/service-templates/${encodeURIComponent(id)}`,
      payload,
    );
  },

  /**
   * `DELETE /api/service-templates/{id}` — delete a template. ADMIN tier
   * only. Unused future occurrences are removed; past ones keep attendance.
   */
  remove(id: string): Promise<void> {
    return apiClient.delete<void>(
      `/api/service-templates/${encodeURIComponent(id)}`,
    );
  },
};
