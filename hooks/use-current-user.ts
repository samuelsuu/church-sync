"use client";

import { useAuthStore } from "@/store/auth-store";
import type { User } from "@/types/auth";

/** Returns the authenticated user, or `null` when there is no session. */
export function useCurrentUser(): User | null {
  return useAuthStore((s) => s.user);
}
