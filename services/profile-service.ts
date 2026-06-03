/**
 * Profile service — the current user's self-service profile endpoint.
 *
 * Like `auth-service`, this is the only place that knows the profile URL and
 * shape; the Zustand store and UI talk to *this*, never to `fetch` directly.
 * The request is a same-origin `/api/*` path that `next.config.ts` proxies to
 * the real backend, so the httpOnly session cookie travels automatically.
 */

import { apiClient } from "@/lib/api-client";
import type { UpdateProfilePayload, User } from "@/types/auth";

export const profileService = {
  /**
   * Updates the signed-in user's own profile (`fullName`, `avatarUrl`).
   *
   * The backend updates safe, self-service fields only — `role` and
   * `churchId` can never be changed through this endpoint. Resolves with the
   * updated user; throws `ApiError` on failure.
   */
  updateProfile(payload: UpdateProfilePayload): Promise<User> {
    return apiClient.patch<User>("/api/profile", payload);
  },

  /**
   * `POST /api/profile/avatar` — uploads a profile picture (JPEG/PNG/WebP,
   * max 5 MB) and sets it as the avatar, replacing any previous one. Sent as
   * `multipart/form-data`; the backend validates the file by its magic bytes.
   *
   * The exact response shape isn't pinned down, so callers re-read the
   * session afterwards for the canonical avatar URL.
   */
  uploadAvatar(file: File): Promise<void> {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<void>("/api/profile/avatar", form);
  },
};
