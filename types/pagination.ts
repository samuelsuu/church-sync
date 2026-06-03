/**
 * Shared list/pagination types.
 *
 * The `churchsync-api` list endpoints all wrap their results the same way:
 *   `{ ok, data: { <entityPlural>: T[], pagination: { … } } }`
 * `lib/pagination.ts` normalizes that into the flat `Paginated<T>` below.
 */

export type SortOrder = "asc" | "desc";

/** The backend's `pagination` object, returned with every list response. */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** A normalized page of results — the entity array plus flattened pagination. */
export interface Paginated<T> extends Pagination {
  items: T[];
}
