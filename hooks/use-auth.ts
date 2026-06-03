"use client";

/**
 * Primary auth hook — the main entrypoint for components that need the
 * session and its lifecycle actions.
 */

import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "@/store/auth-store";

export function useAuth() {
  return useAuthStore(
    useShallow((s) => ({
      user: s.user,
      church: s.church,
      status: s.status,
      isAuthenticated: s.status === "authenticated",
      /** True while the very first session check is still resolving. */
      isLoading: s.status === "idle" || s.status === "loading",
      login: s.login,
      register: s.register,
      logout: s.logout,
      updateProfile: s.updateProfile,
      uploadAvatar: s.uploadAvatar,
      hydrateSession: s.hydrateSession,
    })),
  );
}
