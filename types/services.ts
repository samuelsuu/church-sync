/**
 * Service domain types — mirror the `churchsync-api` services endpoints.
 *
 * A "service" is a single church gathering. Services are NOT created
 * directly: they are generated occurrences, materialised from recurring
 * service templates (see `types/service-templates.ts`) or rolled forward by
 * the nightly cron. `/api/services` is therefore read-only here.
 */

import type { Paginated, SortOrder } from "@/types/pagination";

export type { Paginated };

/* -------------------------------------------------------------------------- */
/*  Service type & status                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Known service types. The API documents `SUNDAY_SERVICE`; the rest are the
 * conventional set used for the template/filter selectors. `serviceType`
 * stays a plain string so an unlisted backend value never breaks rendering.
 */
export const SERVICE_TYPES = [
  "SUNDAY_SERVICE",
  "MIDWEEK_SERVICE",
  "PRAYER_MEETING",
  "BIBLE_STUDY",
  "YOUTH_SERVICE",
  "SPECIAL_SERVICE",
] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

/**
 * Lifecycle of a generated occurrence. The cron rolls past services to
 * `COMPLETED`; typed loosely to tolerate other backend values.
 */
export const SERVICE_STATUSES = [
  "SCHEDULED",
  "COMPLETED",
  "CANCELLED",
] as const;
export type ServiceStatus = (typeof SERVICE_STATUSES)[number];

/* -------------------------------------------------------------------------- */
/*  Entity                                                                    */
/* -------------------------------------------------------------------------- */

/** A generated service occurrence, from `GET /api/services`. */
export interface Service {
  id: string;
  churchId: string;
  title: string;
  serviceType: string;
  /** ISO date (`YYYY-MM-DD`). */
  serviceDate: string;
  /** 24h time (`HH:MM`). */
  startTime: string;
  /** 24h time (`HH:MM`). */
  endTime: string;
  location: string | null;
  /** A `ServiceStatus` in practice; absent on older records. */
  status?: string;
  /** The recurring template this occurrence was generated from, if any. */
  templateId?: string | null;
  createdById: string;
  /** ISO datetime. */
  createdAt: string;
}

/* -------------------------------------------------------------------------- */
/*  List query                                                                */
/* -------------------------------------------------------------------------- */

export const SERVICE_SORT_FIELDS = [
  "serviceDate",
  "createdAt",
  "title",
] as const;
export type ServiceSortField = (typeof SERVICE_SORT_FIELDS)[number];

/** Query parameters accepted by `GET /api/services`. */
export interface ServiceListParams {
  page?: number;
  limit?: number;
  /** Case-insensitive match on the service title / location. */
  search?: string;
  serviceType?: ServiceType;
  status?: ServiceStatus;
  sortBy?: ServiceSortField;
  sortOrder?: SortOrder;
}
