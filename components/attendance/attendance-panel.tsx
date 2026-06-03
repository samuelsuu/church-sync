"use client";

/**
 * AttendancePanel — the live attendance-records manager, wired to
 * `/api/attendance`.
 *
 *   • List     — GET  /api/attendance        (paginated, filterable)
 *   • Check-in — POST /api/attendance/check-in        (ADMIN tier or PASTOR)
 *   • Update   — PATCH /api/attendance/{id}
 *   • Delete   — DELETE /api/attendance/{id}
 */

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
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
import { CheckInForm, toCheckInPayload } from "./check-in-form";
import {
  AttendanceEditForm,
  toUpdateAttendancePayload,
} from "./attendance-edit-form";
import { AttendanceStatusBadge, statusLabel } from "./attendance-status";
import { useAttendance, useDebouncedValue, usePermissions } from "@/hooks";
import { attendanceService } from "@/services/attendance-service";
import { getErrorMessage } from "@/lib/errors";
import {
  ATTENDANCE_STATUSES,
  type AttendanceListParams,
  type AttendanceRecord,
} from "@/types/attendance";

const LIMIT = 10;

/** Formats an ISO check-in time compactly (e.g. "May 21, 11:43 AM"). */
function formatCheckIn(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function AttendancePanel({ onChanged }: { onChanged?: () => void }) {
  const { can } = usePermissions();
  const canManage = can("attendance:manage");

  /* ---- query state ----------------------------------------------------- */
  const [searchInput, setSearchInput] = React.useState("");
  const search = useDebouncedValue(searchInput, 350);
  const [status, setStatus] = React.useState("all");
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    setPage(1);
  }, [search, status]);

  const params = React.useMemo<AttendanceListParams>(
    () => ({
      page,
      limit: LIMIT,
      search: search.trim() || undefined,
      attendanceStatus:
        status !== "all"
          ? (status as AttendanceListParams["attendanceStatus"])
          : undefined,
      sortBy: "checkInTime",
      sortOrder: "desc",
    }),
    [page, search, status],
  );

  const { page: result, isLoading, isRefetching, error, refetch } =
    useAttendance(params);

  const records = result?.items ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  /* ---- modal state ----------------------------------------------------- */
  const [checkInOpen, setCheckInOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AttendanceRecord | null>(null);
  const [deleting, setDeleting] = React.useState<AttendanceRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);

  async function reload() {
    await refetch();
    onChanged?.();
  }

  /* ---- mutations ------------------------------------------------------- */
  async function handleCheckIn(values: Parameters<typeof toCheckInPayload>[0]) {
    await attendanceService.checkIn(toCheckInPayload(values));
    toast.success("Member checked in.");
    setCheckInOpen(false);
    setPage(1);
    await reload();
  }

  async function handleUpdate(
    values: Parameters<typeof toUpdateAttendancePayload>[0],
  ) {
    if (!editing) return;
    await attendanceService.update(
      editing.id,
      toUpdateAttendancePayload(values),
    );
    toast.success("Attendance record updated.");
    setEditing(null);
    await reload();
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await attendanceService.remove(deleting.id);
      toast.success("Attendance record deleted.");
      setDeleting(null);
      if (records.length === 1 && page > 1) {
        setPage((p) => p - 1);
        onChanged?.();
      } else {
        await reload();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  }

  const hasFilters = search.trim() !== "" || status !== "all";
  const rangeStart = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const rangeEnd = Math.min(page * LIMIT, total);

  return (
    <section className="rounded-2xl border border-border bg-surface shadow-soft">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Attendance records
          </h2>
          <p className="text-xs text-muted-foreground">
            {total > 0
              ? `${total} check-in${total === 1 ? "" : "s"} logged`
              : "Every member check-in across your services"}
          </p>
        </div>
        <div className="flex items-center gap-2">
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
          {canManage && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setCheckInOpen(true)}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Check in member
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by member…"
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {ATTENDANCE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </Select>
      </div>

      {/* Table / states */}
      {isLoading ? (
        <div className="space-y-2 p-4 sm:p-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-9 flex-1" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6">
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load attendance"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            }
          />
        </div>
      ) : records.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={UserCheck}
            title={hasFilters ? "No records match" : "No attendance yet"}
            description={
              hasFilters
                ? "Try a different search or status filter."
                : "Check in your first member to start tracking attendance."
            }
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchInput("");
                    setStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : canManage ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCheckInOpen(true)}
                >
                  <UserCheck className="h-4 w-4" />
                  Check in member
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
                <TableHead>Member</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Checked in</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => {
                const name = r.member
                  ? `${r.member.firstName} ${r.member.lastName}`.trim()
                  : "Unknown member";
                return (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={name} size="sm" />
                        <p className="text-sm font-semibold text-foreground">
                          {name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="leading-tight">
                        <p className="text-sm text-foreground">
                          {r.service?.title ?? "—"}
                        </p>
                        {r.service?.serviceDate && (
                          <p className="text-xs text-muted-foreground">
                            {new Intl.DateTimeFormat("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }).format(new Date(r.service.serviceDate))}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <AttendanceStatusBadge status={r.attendanceStatus} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatCheckIn(r.checkInTime)}
                    </TableCell>
                    <TableCell className="text-right">
                      {canManage ? (
                        <Dropdown>
                          <DropdownTrigger asChild>
                            <button
                              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                              aria-label={`Actions for ${name}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownTrigger>
                          <DropdownContent>
                            <DropdownItem
                              icon={Pencil}
                              onSelect={() => setEditing(r)}
                            >
                              Edit record
                            </DropdownItem>
                            <DropdownSeparator />
                            <DropdownItem
                              icon={Trash2}
                              destructive
                              onSelect={() => setDeleting(r)}
                            >
                              Delete
                            </DropdownItem>
                          </DropdownContent>
                        </Dropdown>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && records.length > 0 && (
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

      {/* Check-in */}
      <Modal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        title="Check in a member"
        description="Record a member's attendance for a service."
        size="md"
      >
        <CheckInForm
          onSubmit={handleCheckIn}
          onCancel={() => setCheckInOpen(false)}
        />
      </Modal>

      {/* Edit */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit attendance record"
        size="md"
      >
        {editing && (
          <AttendanceEditForm
            record={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => (deleteBusy ? undefined : setDeleting(null))}
        title="Delete attendance record"
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setDeleting(null)}
              disabled={deleteBusy}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleDelete()}
              disabled={deleteBusy}
            >
              {deleteBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete record
                </>
              )}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Delete this attendance record for{" "}
          <span className="font-semibold text-foreground">
            {deleting?.member
              ? `${deleting.member.firstName} ${deleting.member.lastName}`
              : "this member"}
          </span>
          ? This cannot be undone.
        </p>
      </Modal>
    </section>
  );
}
