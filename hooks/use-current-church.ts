"use client";

import { useAuthStore } from "@/store/auth-store";
import type { Church } from "@/types/auth";

/**
 * Returns the church workspace the current user belongs to.
 * This is what makes the dashboard "church-aware" — navigation, branding,
 * and data scoping all read from here.
 */
export function useCurrentChurch(): Church | null {
  return useAuthStore((s) => s.church);
}
