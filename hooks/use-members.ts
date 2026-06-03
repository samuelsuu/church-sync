"use client";

/**
 * Data hooks for the members feature.
 *
 *   • `useMembers`     — a paginated/filtered page of members, with `refetch`.
 *   • `useMemberStats` — headline counts (total + per-status) for the stat cards.
 *
 * Both are self-contained (no React Query): `useState` + `useEffect` against
 * `members-service`, with a request-id guard so a slow response can't
 * overwrite a newer one.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { membersService } from "@/services/members-service";
import { getErrorMessage } from "@/lib/errors";
import type { Member, MemberListParams, Paginated } from "@/types/members";

/* -------------------------------------------------------------------------- */
/*  useMembers                                                                */
/* -------------------------------------------------------------------------- */

export interface UseMembersResult {
  page: Paginated<Member> | null;
  isLoading: boolean;
  /** True on background refetches once data already exists. */
  isRefetching: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useMembers(params: MemberListParams): UseMembersResult {
  const [page, setPage] = useState<Paginated<Member> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Serialize params so the fetch callback is stable until a value changes.
  const key = JSON.stringify(params);
  const reqId = useRef(0);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    if (hasData.current) setIsRefetching(true);
    else setIsLoading(true);
    setError(null);
    try {
      const result = await membersService.list(JSON.parse(key));
      if (id !== reqId.current) return; // a newer request superseded this one
      setPage(result);
      hasData.current = true;
    } catch (err) {
      if (id !== reqId.current) return;
      setError(getErrorMessage(err));
    } finally {
      if (id === reqId.current) {
        setIsLoading(false);
        setIsRefetching(false);
      }
    }
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { page, isLoading, isRefetching, error, refetch: load };
}

/* -------------------------------------------------------------------------- */
/*  useMemberStats                                                            */
/* -------------------------------------------------------------------------- */

export interface MemberStats {
  total: number;
  active: number;
  visitors: number;
  newConverts: number;
}

export interface UseMemberStatsResult {
  stats: MemberStats | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
}

/**
 * Headline counts for the stat cards. Each figure is the `total` of a
 * `limit: 1` list query — cheap, and always in sync with the real data.
 */
export function useMemberStats(): UseMemberStatsResult {
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setIsLoading(true);
    try {
      const [total, active, visitors, newConverts] = await Promise.all([
        membersService.list({ limit: 1 }),
        membersService.list({ limit: 1, status: "ACTIVE" }),
        membersService.list({ limit: 1, status: "VISITOR" }),
        membersService.list({ limit: 1, status: "NEW_CONVERT" }),
      ]);
      if (id !== reqId.current) return;
      setStats({
        total: total.total,
        active: active.total,
        visitors: visitors.total,
        newConverts: newConverts.total,
      });
    } catch {
      // Stats are non-critical — fail quietly and leave them blank.
      if (id === reqId.current) setStats(null);
    } finally {
      if (id === reqId.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { stats, isLoading, refetch: load };
}
