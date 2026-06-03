/**
 * Departments service — the only place that knows the `/api/departments`
 * URLs and shapes, including the nested per-department membership endpoints.
 */

import { apiClient } from "@/lib/api-client";
import { normalizeList } from "@/lib/pagination";
import type {
  AddDepartmentMemberPayload,
  CreateDepartmentPayload,
  Department,
  DepartmentListParams,
  DepartmentMember,
  DepartmentMemberListParams,
  Paginated,
  UpdateDepartmentMemberPayload,
  UpdateDepartmentPayload,
} from "@/types/departments";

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

export const departmentsService = {
  /**
   * `GET /api/departments` — a paginated page of departments, each with its
   * leader and a live member count. Any role except MEMBER.
   */
  async list(
    params: DepartmentListParams = {},
  ): Promise<Paginated<Department>> {
    const raw = await apiClient.get<unknown>(
      `/api/departments${buildQuery(params)}`,
    );
    return normalizeList<Department>(raw, {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
  },

  /** `GET /api/departments/{id}` — a single department by id. */
  getById(id: string): Promise<Department> {
    return apiClient.get<Department>(
      `/api/departments/${encodeURIComponent(id)}`,
    );
  },

  /** `POST /api/departments` — create a department. ADMIN tier or PASTOR. */
  create(payload: CreateDepartmentPayload): Promise<Department> {
    return apiClient.post<Department>("/api/departments", payload);
  },

  /** `PATCH /api/departments/{id}` — update a department. */
  update(
    id: string,
    payload: UpdateDepartmentPayload,
  ): Promise<Department> {
    return apiClient.patch<Department>(
      `/api/departments/${encodeURIComponent(id)}`,
      payload,
    );
  },

  /** `DELETE /api/departments/{id}` — soft-delete a department. */
  remove(id: string): Promise<void> {
    return apiClient.delete<void>(
      `/api/departments/${encodeURIComponent(id)}`,
    );
  },

  /* ---- per-department membership -------------------------------------- */

  /** `GET /api/departments/{id}/members` — a department's member roster. */
  async listMembers(
    id: string,
    params: DepartmentMemberListParams = {},
  ): Promise<Paginated<DepartmentMember>> {
    const raw = await apiClient.get<unknown>(
      `/api/departments/${encodeURIComponent(id)}/members${buildQuery(params)}`,
    );
    return normalizeList<DepartmentMember>(raw, {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
  },

  /** `POST /api/departments/{id}/members` — add a member to a department. */
  addMember(
    id: string,
    payload: AddDepartmentMemberPayload,
  ): Promise<DepartmentMember> {
    return apiClient.post<DepartmentMember>(
      `/api/departments/${encodeURIComponent(id)}/members`,
      payload,
    );
  },

  /**
   * `PATCH /api/departments/{id}/members/{memberId}` — change a member's
   * role within the department.
   */
  updateMemberRole(
    id: string,
    memberId: string,
    payload: UpdateDepartmentMemberPayload,
  ): Promise<DepartmentMember> {
    return apiClient.patch<DepartmentMember>(
      `/api/departments/${encodeURIComponent(id)}/members/${encodeURIComponent(
        memberId,
      )}`,
      payload,
    );
  },

  /**
   * `DELETE /api/departments/{id}/members/{memberId}` — remove a member from
   * the department.
   */
  removeMember(id: string, memberId: string): Promise<void> {
    return apiClient.delete<void>(
      `/api/departments/${encodeURIComponent(id)}/members/${encodeURIComponent(
        memberId,
      )}`,
    );
  },
};
