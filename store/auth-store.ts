/**
 * Zustand auth store — the client-side source of truth for the session.
 *
 * Deliberately NOT persisted to localStorage. Persisting auth state would
 * mean trusting client storage and risk showing stale UI. Instead:
 *
 *   • The httpOnly session cookie *is* the persistence layer.
 *   • On every app load, `hydrateSession()` re-validates against `/api/auth/me`.
 *
 * So a hard refresh restores the session from the backend, and no sensitive
 * token ever touches JavaScript-readable storage.
 */

import { create } from "zustand";
import { authService } from "@/services/auth-service";
import { profileService } from "@/services/profile-service";
import type {
  AuthStatus,
  Church,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from "@/types/auth";

interface AuthState {
  user: User | null;
  church: Church | null;
  status: AuthStatus;
}

interface AuthActions {
  /** Restore the session from the httpOnly cookie. Never throws. */
  hydrateSession: () => Promise<void>;
  /** Authenticate an existing user. Throws `ApiError` on failure. */
  login: (payload: LoginPayload) => Promise<void>;
  /** Create a church workspace + admin user. Throws `ApiError` on failure. */
  register: (payload: RegisterPayload) => Promise<void>;
  /** End the session locally and on the server. Never throws. */
  logout: () => Promise<void>;
  /**
   * Update the signed-in user's own profile (`fullName`, `avatarUrl`) and
   * merge the result into the session. Throws `ApiError` on failure.
   */
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  /**
   * Upload a new avatar image and refresh the session so the new URL is
   * reflected app-wide. Throws `ApiError` on failure.
   */
  uploadAvatar: (file: File) => Promise<void>;
  setUser: (user: User) => void;
  setChurch: (church: Church) => void;
  /** Clear all auth state synchronously (used on forced session expiry). */
  reset: () => void;
}

export type AuthStore = AuthState & AuthActions;

const UNAUTHENTICATED: AuthState = {
  user: null,
  church: null,
  status: "unauthenticated",
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  church: null,
  status: "idle",

  hydrateSession: async () => {
    set({ status: "loading" });
    try {
      const { user, church } = await authService.getSession();
      set({ user, church, status: "authenticated" });
    } catch {
      // No valid session (or refresh also failed) — treat as logged out.
      set(UNAUTHENTICATED);
    }
  },

  login: async (payload) => {
    const { user, church } = await authService.login(payload);
    set({ user, church, status: "authenticated" });
  },

  register: async (payload) => {
    // The backend provisions the workspace AND opens a session (sets the
    // auth cookies), but its response carries only the new church slug —
    // so load the full { user, church } from /api/me.
    await authService.register(payload);
    const { user, church } = await authService.getSession();
    set({ user, church, status: "authenticated" });
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      // Always clear locally, even if the network call failed.
      set(UNAUTHENTICATED);
    }
  },

  updateProfile: async (payload) => {
    const updated = await profileService.updateProfile(payload);
    // Merge rather than replace: the PATCH response may omit fields the
    // session already holds (e.g. `churchId`, present only on /api/me).
    set((state) => ({
      user: state.user ? { ...state.user, ...updated } : updated,
    }));
  },

  uploadAvatar: async (file) => {
    await profileService.uploadAvatar(file);
    // The upload endpoint's response shape isn't pinned down — re-read the
    // session so the new avatar URL is always correct.
    const { user } = await authService.getSession();
    set((state) => ({
      user: state.user ? { ...state.user, ...user } : user,
    }));
  },

  setUser: (user) => set({ user }),
  setChurch: (church) => set({ church }),
  reset: () => set(UNAUTHENTICATED),
}));
