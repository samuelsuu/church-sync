/**
 * Core domain & auth types for the ChurchSync multi-tenant platform.
 *
 * These mirror exactly what the backend auth API returns (see the
 * `churchsync-api` service). The frontend treats the backend as the single
 * source of truth — every type here is populated from a server response.
 */

/* -------------------------------------------------------------------------- */
/*  Roles                                                                     */
/* -------------------------------------------------------------------------- */

/** All roles a member can hold inside a church workspace. Matches the backend. */
export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "PASTOR",
  "ACCOUNTANT",
  "MEMBER",
] as const;

export type Role = (typeof ROLES)[number];

/* -------------------------------------------------------------------------- */
/*  Entities (exact shapes returned by /api/auth/login and /api/me)            */
/* -------------------------------------------------------------------------- */

/** A church workspace (the tenant). Every user belongs to exactly one. */
export interface Church {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
}

/** An authenticated user / profile. */
export interface User {
  id: string;
  email: string;
  fullName: string;
  /**
   * Role comes from the backend and shapes the UI only — never a security
   * boundary. The API re-authorizes every request server-side.
   */
  role: Role;
  avatarUrl: string | null;
  /** Present in the GET /api/me response; absent from the login response. */
  churchId?: string;
}

/** The session payload returned by `/api/auth/login` and `/api/me`. */
export interface Session {
  user: User;
  church: Church;
}

/* -------------------------------------------------------------------------- */
/*  Auth lifecycle                                                            */
/* -------------------------------------------------------------------------- */

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated";

/* -------------------------------------------------------------------------- */
/*  API request payloads                                                      */
/* -------------------------------------------------------------------------- */

export interface LoginPayload {
  email: string;
  password: string;
}

/**
 * Workspace registration — provisions a church + its first ADMIN user.
 * `email` is the admin's personal login email; `churchEmail` is the church's
 * public contact email. They are intentionally separate.
 */
export interface RegisterPayload {
  churchName: string;
  /** Optional — the backend auto-generates a unique slug when omitted. */
  churchSlug?: string;
  churchEmail: string;
  churchPhone?: string;
  churchAddress?: string;
  fullName: string;
  email: string;
  password: string;
}

/** `/api/auth/register` response. The session cookie is also set on success. */
export interface RegisterResult {
  churchSlug: string;
}

/** `/api/auth/refresh` response. */
export interface RefreshResult {
  expiresAt: number | null;
  userId: string;
}

/**
 * `PATCH /api/profile` payload — the current user editing their OWN profile.
 *
 * Self-service, safe fields only. `role` and `churchId` are intentionally
 * absent: the backend rejects any attempt to change them through this
 * endpoint, regardless of what the client sends. Both fields are optional —
 * it is a PATCH, so callers send only what changed.
 */
export interface UpdateProfilePayload {
  fullName?: string;
  /** A URL to the avatar image, or `null` to clear it. */
  avatarUrl?: string | null;
}

/* -------------------------------------------------------------------------- */
/*  API response envelopes — every backend response is wrapped                */
/* -------------------------------------------------------------------------- */

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: string;
    /** Optional extra context — e.g. Zod's `{ formErrors, fieldErrors }`. */
    details?: unknown;
  };
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;
