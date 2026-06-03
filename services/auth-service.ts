/**
 * Auth service — the only place that knows the auth endpoint URLs and shapes.
 *
 * The Zustand store and hooks talk to *this*, never to `fetch` directly, so
 * the transport can change without touching UI code. URLs are same-origin
 * `/api/*` paths; `next.config.ts` proxies them to the real backend.
 */

import { apiClient } from "@/lib/api-client";
import type {
  LoginPayload,
  RefreshResult,
  RegisterPayload,
  RegisterResult,
  Session,
} from "@/types/auth";

export const authService = {
  /**
   * Creates a church workspace + its first admin user. The backend also opens
   * a session (sets the cookies); it returns only the new church slug, so the
   * caller follows up with `getSession()` to load the user + church.
   * `skipAuthRetry` — no session exists yet, so a 401 must not trigger refresh.
   */
  register(payload: RegisterPayload): Promise<RegisterResult> {
    return apiClient.post<RegisterResult>("/api/auth/register", payload, {
      skipAuthRetry: true,
    });
  },

  /** Authenticates an existing user; returns the session ({ user, church }). */
  login(payload: LoginPayload): Promise<Session> {
    return apiClient.post<Session>("/api/auth/login", payload, {
      skipAuthRetry: true,
    });
  },

  /** Clears the session server-side (revokes the Supabase auth cookies). */
  logout(): Promise<void> {
    return apiClient.post<void>("/api/auth/logout", undefined, {
      skipAuthRetry: true,
    });
  },

  /**
   * Returns the current session. A `401` here is recoverable: the API client
   * refreshes and retries once before this promise rejects. This is the call
   * behind session restoration on app load.
   */
  getSession(): Promise<Session> {
    return apiClient.get<Session>("/api/me");
  },

  /** Explicitly rotates the access/refresh tokens. */
  refresh(): Promise<RefreshResult> {
    return apiClient.post<RefreshResult>("/api/auth/refresh", undefined, {
      skipAuthRetry: true,
    });
  },
};
