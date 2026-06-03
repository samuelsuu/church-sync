"use client";

/**
 * ServicesPanel — a read-only view of generated service occurrences, wired to
 * `GET /api/services`.
 *
 * Services are not created or edited here: they are materialised from the
 * recurring templates in `ServiceTemplatesPanel` and rolled forward by the
 * nightly cron. This panel just lists, filters, and paginates them.
 */

import * as React from "react";
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebouncedValue, useServices } from "@/hooks";
import { formatDate, formatTime, titleCase } from "@/lib/utils";
import {
  SERVICE_STATUSES,
  SERVICE_TYPES,
  type ServiceListParams,
  type ServiceSortField,
} from "@/types/services";
import type { SortOrder } from "@/types/pagination";

const LIMIT = 8;

const SORT_OPTIONS: {
  value: string;
  label: string;
  sortBy: ServiceSortField;
  sortOrder: SortOrder;
}[] = [
  { value: "serviceDate:desc", label: "Latest date", sortBy: "serviceDate", sortOrder: "desc" },
  { value: "serviceDate:asc", label: "Earliest date", sortBy: "serviceDate", sortOrder: "asc" },
  { value: "createdAt:desc", label: "Recently added", sortBy: "createdAt", sortOrder: "desc" },
  { value: "title:asc", label: "Title (A–Z)", sortBy: "title", sortOrder: "asc" },
];

const STATUS_VARIANT: Record<string, BadgeProps["variant"]> = {
  SCHEDULED: "info",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export function ServicesPanel() {
  /* ---- query state ----------------------------------------------------- */
  const [searchInput, setSearchInput] = React.useState("");
  const search = useDebouncedValue(searchInput, 350);
  const [serviceType, setServiceType] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [sort, setSort] = React.useState(SORT_OPTIONS[0].value);
  const [page, setPage] = React.useState(1);

  const activeSort =
    SORT_OPTIONS.find((s) => s.value === sort) ?? SORT_OPTIONS[0];

  React.useEffect(() => {
    setPage(1);
  }, [search, serviceType, status, sort]);

  const params = React.useMemo<ServiceListParams>(
    () => ({
      page,
      limit: LIMIT,
      search: search.trim() || undefined,
      serviceType:
        serviceType !== "all"
          ? (serviceType as ServiceListParams["serviceType"])
          : undefined,
      status:
        status !== "all"
          ? (status as ServiceListParams["status"])
          : undefined,
      sortBy: activeSort.sortBy,
      sortOrder: activeSort.sortOrder,
    }),
    [page, search, serviceType, status, activeSort],
  );

  const { page: result, isLoading, isRefetching, error, refetch } =
    useServices(params);

  const services = result?.items ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  const hasFilters =
    search.trim() !== "" || serviceType !== "all" || status !== "all";
  const rangeStart = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const rangeEnd = Math.min(page * LIMIT, total);

  return (
    <section className="rounded-2xl border border-border bg-surface shadow-soft">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <CalendarDays className="h-4 w-4 text-primary" />
            Service occurrences
          </h2>
          <p className="text-xs text-muted-foreground">
            {total > 0
              ? `${total} service${total === 1 ? "" : "s"} generated`
              : "Individual services, generated from your templates"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isLoading || isRefetching}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search services…"
            className="pl-9"
          />
        </div>
        <Select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
          aria-label="Filter by service type"
        >
          <option value="all">All types</option>
          {SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCase(t)}
            </option>
          ))}
        </Select>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {SERVICE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort services"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>

      {/* Table / states */}
      {isLoading ? (
        <div className="space-y-2 p-4 sm:p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6">
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load services"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            }
          />
        </div>
      ) : services.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CalendarDays}
            title={hasFilters ? "No services match" : "No services yet"}
            description={
              hasFilters
                ? "Try a different search or filter."
                : "Create a recurring template above — occurrences will appear here automatically."
            }
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchInput("");
                    setServiceType("all");
                    setStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className={isRefetching ? "opacity-60 transition-opacity" : ""}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="text-sm font-semibold text-foreground">
                      {s.title}
                    </p>
                  </TableCell>
                  <TableCell>
                    {s.serviceType ? (
                      <Badge variant="outline">
                        {titleCase(s.serviceType)}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(s.serviceDate)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(s.startTime)} – {formatTime(s.endTime)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {s.location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {s.location}
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    {s.status ? (
                      <Badge variant={STATUS_VARIANT[s.status] ?? "default"}>
                        {titleCase(s.status)}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && services.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of <span className="font-semibold text-foreground">{total}</span>
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isRefetching}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-1 text-xs font-medium text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || isRefetching}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
