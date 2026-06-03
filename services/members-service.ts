/**
 * Members service — the only place that knows the `/api/members` URLs and
 * shapes. The data hooks and UI talk to *this*, never to `fetch` directly.
 *
 * Same-origin `/api/*` paths; `next.config.ts` proxies them to the backend,
 * so the httpOnly session cookie travels with every request.
 */

import { apiClient } from "@/lib/api-client";
import { normalizeList } from "@/lib/pagination";
import type {
  CreateMemberPayload,
  Member,
  MemberListParams,
  Paginated,
  UpdateMemberPayload,
} from "@/types/members";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

/** Serializes list params into a query string, skipping empty values. */
function buildQuery(params: MemberListParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

/* -------------------------------------------------------------------------- */
/*  Service                                                                   */
/* -------------------------------------------------------------------------- */

export const membersService = {
  /**
   * `GET /api/members` — a paginated, searchable, filterable page of members
   * in the caller's church (soft-deleted excluded). Any role except MEMBER.
   */
  async list(params: MemberListParams = {}): Promise<Paginated<Member>> {
    const raw = await apiClient.get<unknown>(
      `/api/members${buildQuery(params)}`,
    );
    return normalizeList<Member>(raw, {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    });
  },

  /** `GET /api/members/{id}` — a single member by id. */
  getById(id: string): Promise<Member> {
    return apiClient.get<Member>(`/api/members/${encodeURIComponent(id)}`);
  },

  /** `POST /api/members` — create a member. ADMIN tier only. */
  create(payload: CreateMemberPayload): Promise<Member> {
    return apiClient.post<Member>("/api/members", payload);
  },

  /** `PATCH /api/members/{id}` — update a member. ADMIN tier or PASTOR. */
  update(id: string, payload: UpdateMemberPayload): Promise<Member> {
    return apiClient.patch<Member>(
      `/api/members/${encodeURIComponent(id)}`,
      payload,
    );
  },

  /**
   * `DELETE /api/members/{id}` — soft-delete a member (sets `deletedAt`; the
   * row is retained and recoverable). ADMIN tier only.
   */
  remove(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/members/${encodeURIComponent(id)}`);
  },

  /**
   * `POST /api/members/{id}/image` — uploads a photo (JPEG/PNG/WebP, max
   * 5 MB) and sets it as the member's profile image, replacing any previous
   * one. ADMIN tier or PASTOR. Sent as `multipart/form-data`; the backend
   * validates the file by its magic bytes. Pair with `getById` for the
   * canonical updated record.
   */
  uploadImage(id: string, file: File): Promise<void> {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<void>(
      `/api/members/${encodeURIComponent(id)}/image`,
      form,
    );
  },
};
