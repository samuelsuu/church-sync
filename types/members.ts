/**
 * Member domain types — mirror the `churchsync-api` members endpoints
 * (`/api/members`). The frontend treats the backend as the source of truth.
 */

import type { Paginated, SortOrder } from "@/types/pagination";

// Re-exported so existing `@/types/members` importers keep working.
export type { Paginated, SortOrder };

/* -------------------------------------------------------------------------- */
/*  Enums                                                                     */
/* -------------------------------------------------------------------------- */

/** A member's standing in the church. Matches the API's `status` filter. */
export const MEMBERSHIP_STATUSES = [
  "ACTIVE",
  "INACTIVE",
  "VISITOR",
  "NEW_CONVERT",
] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const GENDERS = ["MALE", "FEMALE"] as const;
export type Gender = (typeof GENDERS)[number];

export const MARITAL_STATUSES = [
  "SINGLE",
  "MARRIED",
  "DIVORCED",
  "WIDOWED",
] as const;
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];

/* -------------------------------------------------------------------------- */
/*  Entity                                                                    */
/* -------------------------------------------------------------------------- */

/** A church member, as returned by `/api/members` and `/api/members/{id}`. */
export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  gender: Gender | null;
  maritalStatus: MaritalStatus | null;
  address: string | null;
  department: string | null;
  membershipStatus: MembershipStatus;
  /** ISO date (`YYYY-MM-DD`). */
  dateOfBirth: string | null;
  /** ISO date (`YYYY-MM-DD`). */
  joinedAt: string | null;
  profileImage: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
  notes: string | null;
  churchId?: string;
  /** ISO datetime. */
  createdAt: string;
  /** ISO datetime. */
  updatedAt?: string;
  /** Set when soft-deleted; excluded from listings. */
  deletedAt?: string | null;
}

/* -------------------------------------------------------------------------- */
/*  List query + pagination                                                   */
/* -------------------------------------------------------------------------- */

export const MEMBER_SORT_FIELDS = [
  "createdAt",
  "firstName",
  "lastName",
  "joinedAt",
] as const;
export type MemberSortField = (typeof MEMBER_SORT_FIELDS)[number];

/** Query parameters accepted by `GET /api/members`. */
export interface MemberListParams {
  page?: number;
  limit?: number;
  /** Case-insensitive match on first/last name, email, or phone. */
  search?: string;
  department?: string;
  status?: MembershipStatus;
  gender?: Gender;
  sortBy?: MemberSortField;
  sortOrder?: SortOrder;
}

/* -------------------------------------------------------------------------- */
/*  Write payloads                                                            */
/* -------------------------------------------------------------------------- */

/** `POST /api/members` body. `firstName`/`lastName` required; rest optional. */
export interface CreateMemberPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  address?: string;
  department?: string;
  membershipStatus?: MembershipStatus;
  dateOfBirth?: string;
  joinedAt?: string;
  profileImage?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  notes?: string;
}

/** `PATCH /api/members/{id}` body — every field is optional. */
export type UpdateMemberPayload = Partial<CreateMemberPayload>;
