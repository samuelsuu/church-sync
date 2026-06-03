/**
 * Normalizes a `churchsync-api` list response into a flat `Paginated<T>`.
 *
 * The backend nests results as `data: { <entityPlural>: T[], pagination: {…} }`
 * — e.g. `{ services: [...], pagination: {...} }`. This helper finds the array
 * regardless of its key name and reads the `pagination` block, tolerating a
 * few shape variations so a backend tweak doesn't silently break paging.
 */

import type { Paginated } from "@/types/pagination";

interface RawPagination {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  pages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export function normalizeList<T>(
  raw: unknown,
  fallback: { page: number; limit: number },
): Paginated<T> {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  // The entity array is named after the entity (`services`, `members`, …) —
  // just pick the first array-valued property.
  const items =
    (Object.values(data).find((value) => Array.isArray(value)) as
      | T[]
      | undefined) ?? [];

  // Pagination lives under `data.pagination`; fall back to `data` itself in
  // case a flatter shape is ever returned.
  const meta = (
    data.pagination && typeof data.pagination === "object"
      ? data.pagination
      : data
  ) as RawPagination;

  const page = meta.page ?? fallback.page;
  const limit = meta.limit ?? fallback.limit;
  const total = meta.total ?? items.length;
  const totalPages =
    meta.totalPages ??
    meta.pages ??
    (limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1);

  return {
    items,
    page,
    limit,
    total,
    totalPages,
    hasNextPage: meta.hasNextPage ?? page < totalPages,
    hasPrevPage: meta.hasPrevPage ?? page > 1,
  };
}
