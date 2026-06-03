/**
 * Department domain types — mirror the `churchsync-api` `/api/departments`
 * endpoints. A department is a church team (Choir, Ushers, …); each has a
 * leader, a color/icon for display, and a roster of department members.
 */

import type { Paginated, SortOrder } from "@/types/pagination";

export type { Paginated };

/* -------------------------------------------------------------------------- */
/*  Roles                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A member's role within a department — matches the backend enum.
 * `DepartmentMember.role` stays a string so an unlisted backend value never
 * breaks rendering.
 */
export const DEPARTMENT_ROLES = [
  "LEADER",
  "ASSISTANT_LEADER",
  "SECRETARY",
  "MEMBER",
] as const;
export type DepartmentRole = (typeof DEPARTMENT_ROLES)[number];

/* -------------------------------------------------------------------------- */
/*  Entities                                                                  */
/* -------------------------------------------------------------------------- */

/** The leader summary embedded in a department. */
export interface DepartmentLeader {
  id: string;
  firstName: string;
  lastName: string;
}

/** A department / church team, from `GET /api/departments`. */
export interface Department {
  id: string;
  churchId: string;
  name: string;
  description: string | null;
  /** Hex color for the department's icon tile (e.g. `#3B82F6`). */
  color: string | null;
  /** Icon key (e.g. `music-note`); resolved via `getDepartmentIcon`. */
  icon: string | null;
  isActive: boolean;
  leaderId: string | null;
  createdById?: string;
  updatedById?: string;
  createdAt: string;
  updatedAt?: string;
  leader: DepartmentLeader | null;
  /** Live aggregate counts returned with the list. */
  _count?: { members: number };
}

/** A department-membership record, from `GET /api/departments/{id}/members`. */
export interface DepartmentMember {
  id: string;
  churchId: string;
  departmentId: string;
  memberId: string;
  /** A `DepartmentRole` in practice. */
  role: string;
  /** ISO datetime. */
  joinedAt: string;
  createdAt: string;
  member: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
}

/* -------------------------------------------------------------------------- */
/*  List query                                                                */
/* -------------------------------------------------------------------------- */

/** Query parameters accepted by `GET /api/departments`. */
export interface DepartmentListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

/** Query parameters accepted by `GET /api/departments/{id}/members`. */
export interface DepartmentMemberListParams {
  page?: number;
  limit?: number;
}

/* -------------------------------------------------------------------------- */
/*  Write payloads                                                            */
/* -------------------------------------------------------------------------- */

/** `POST /api/departments` body. */
export interface CreateDepartmentPayload {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  leaderId?: string;
  isActive?: boolean;
}

/** `PATCH /api/departments/{id}` body — every field is optional. */
export type UpdateDepartmentPayload = Partial<CreateDepartmentPayload>;

/** `POST /api/departments/{id}/members` body. */
export interface AddDepartmentMemberPayload {
  memberId: string;
  role: string;
}

/** `PATCH /api/departments/{id}/members/{memberId}` body. */
export interface UpdateDepartmentMemberPayload {
  role: string;
}
