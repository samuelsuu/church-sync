"use client";

/**
 * Members — wired to the live `/api/members` endpoints.
 *
 *   • List      — GET  /api/members  (paginated, searched, filtered, sorted)
 *   • Create    — POST /api/members           (ADMIN tier)
 *   • Detail    — GET  /api/members/{id}
 *   • Update    — PATCH /api/members/{id}      (ADMIN tier or PASTOR)
 *   • Delete    — DELETE /api/members/{id}     (ADMIN tier, soft-delete)
 *
 * Role-gated buttons are a UX convenience; the backend re-authorizes every
 * request regardless of what the client shows.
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
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Input, Label, Select } from "@/components/ui/input";
import { Drawer, Modal } from "@/components/ui/modal";
import { EmptyState, SectionHeader } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { MiniStat } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MemberForm,
  toMemberPayload,
} from "@/components/members/member-form";
import {
  MemberDetail,
  STATUS_LABEL,
  STATUS_VARIANT,
} from "@/components/members/member-detail";
import {
  useDebouncedValue,
  useDepartmentOptions,
  useMembers,
  useMemberStats,
  usePermissions,
} from "@/hooks";
import { membersService } from "@/services/members-service";
import { getErrorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/utils";
import {
  MEMBERSHIP_STATUSES,
  type Member,
  type MemberListParams,
  type MemberSortField,
  type SortOrder,
} from "@/types/members";

const LIMIT = 10;

const SORT_OPTIONS: {
  value: string;
  label: string;
  sortBy: MemberSortField;
  sortOrder: SortOrder;
}[] = [
  { value: "createdAt:desc", label: "Newest first", sortBy: "createdAt", sortOrder: "desc" },
  { value: "createdAt:asc", label: "Oldest first", sortBy: "createdAt", sortOrder: "asc" },
  { value: "firstName:asc", label: "First name (A–Z)", sortBy: "firstName", sortOrder: "asc" },
  { value: "lastName:asc", label: "Last name (A–Z)", sortBy: "lastName", sortOrder: "asc" },
  { value: "joinedAt:desc", label: "Recently joined", sortBy: "joinedAt", sortOrder: "desc" },
];

const titleCase = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

/** Builds a compact, windowed list of page numbers around the current page. */
function pageWindow(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current]);
  for (let d = 1; d <= 1; d++) {
    pages.add(Math.max(1, current - d));
    pages.add(Math.min(total, current + d));
  }
  return [...pages].sort((a, b) => a - b);
}

export default function MembersPage() {
  const { isRole } = usePermissions();
  const canCreate = isRole("SUPER_ADMIN", "ADMIN");
  const canEdit = isRole("SUPER_ADMIN", "ADMIN", "PASTOR");
  const canDelete = isRole("SUPER_ADMIN", "ADMIN");

  /* ---- filter / query state -------------------------------------------- */
  const [searchInput, setSearchInput] = React.useState("");
  const search = useDebouncedValue(searchInput, 350);
  const [status, setStatus] = React.useState<string>("all");
  const [department, setDepartment] = React.useState("all");
  const [sort, setSort] = React.useState(SORT_OPTIONS[0].value);
  const [page, setPage] = React.useState(1);

  const { departments: departmentOptions } = useDepartmentOptions();
  const activeSort =
    SORT_OPTIONS.find((s) => s.value === sort) ?? SORT_OPTIONS[0];

  // Any filter change returns to page 1.
  React.useEffect(() => {
    setPage(1);
  }, [search, status, department, sort]);

  const params = React.useMemo<MemberListParams>(
    () => ({
      page,
      limit: LIMIT,
      search: search.trim() || undefined,
      status:
        status !== "all"
          ? (status as MemberListParams["status"])
          : undefined,
      department: department !== "all" ? department : undefined,
      sortBy: activeSort.sortBy,
      sortOrder: activeSort.sortOrder,
    }),
    [page, search, status, department, activeSort],
  );

  const { page: result, isLoading, isRefetching, error, refetch } =
    useMembers(params);
  const { stats, refetch: refetchStats } = useMemberStats();

  const members = result?.items ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  /* ---- modal / drawer state -------------------------------------------- */
  const [addOpen, setAddOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Member | null>(null);
  const [deleting, setDeleting] = React.useState<Member | null>(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);
  const [selected, setSelected] = React.useState<Member | null>(null);
  const [detail, setDetail] = React.useState<Member | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);

  function openDrawer(member: Member) {
    setSelected(member);
    setDetail(null);
    setDetailLoading(true);
    membersService
      .getById(member.id)
      .then(setDetail)
      .catch(() => {
        /* fall back to the list-row data silently */
      })
      .finally(() => setDetailLoading(false));
  }

  function closeDrawer() {
    setSelected(null);
    setDetail(null);
  }

  async function reloadAll() {
    await Promise.all([refetch(), refetchStats()]);
  }

  /* ---- mutations ------------------------------------------------------- */
  async function handleCreate(values: Parameters<typeof toMemberPayload>[0]) {
    await membersService.create(toMemberPayload(values));
    toast.success("Member added.");
    setAddOpen(false);
    setPage(1);
    await reloadAll();
  }

  async function handleUpdate(values: Parameters<typeof toMemberPayload>[0]) {
    if (!editing) return;
    const updated = await membersService.update(
      editing.id,
      toMemberPayload(values),
    );
    toast.success("Member updated.");
    setEditing(null);
    // Keep an open drawer in sync with the edit.
    if (selected?.id === updated.id) {
      setSelected(updated);
      setDetail(updated);
    }
    await reloadAll();
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await membersService.remove(deleting.id);
      toast.success(
        `${deleting.firstName} ${deleting.lastName} was removed.`,
      );
      if (selected?.id === deleting.id) closeDrawer();
      setDeleting(null);
      // Stepping back a page (if we just emptied this one) triggers a refetch;
      // otherwise refetch in place.
      if (members.length === 1 && page > 1) {
        setPage((p) => p - 1);
        await refetchStats();
      } else {
        await reloadAll();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  }

  const hasFilters =
    search.trim() !== "" || status !== "all" || department !== "all";

  const rangeStart = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const rangeEnd = Math.min(page * LIMIT, total);

  const drawerMember = detail ?? selected;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Membership"
        title="Members"
        description="Manage every soul God has entrusted to your church — from first-time visitors to lifelong members."
        actions={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() => void refetch()}
              disabled={isLoading || isRefetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            {canCreate && (
              <Button
                variant="primary"
                size="md"
                onClick={() => setAddOpen(true)}
              >
                <UserPlus className="h-4 w-4" />
                Add member
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat
          label="Total members"
          value={stats ? stats.total : "—"}
        />
        <MiniStat label="Active" value={stats ? stats.active : "—"} />
        <MiniStat label="Visitors" value={stats ? stats.visitors : "—"} />
        <MiniStat
          label="New converts"
          value={stats ? stats.newConverts : "—"}
        />
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-soft">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1 lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email, or phone…"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                {MEMBERSHIP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </Select>
              <Select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                aria-label="Filter by department"
              >
                <option value="all">All departments</option>
                {departmentOptions.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </Select>
              <Select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort members"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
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
              title="Couldn't load members"
              description={error}
              action={
                <Button variant="primary" size="sm" onClick={() => void refetch()}>
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </Button>
              }
            />
          </div>
        ) : members.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title={
                hasFilters ? "No members match these filters" : "No members yet"
              }
              description={
                hasFilters
                  ? "Try a different search or clear the filters."
                  : "Add your first member to start building your directory."
              }
              action={
                hasFilters ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchInput("");
                      setStatus("all");
                      setDepartment("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : canCreate ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setAddOpen(true)}
                  >
                    <UserPlus className="h-4 w-4" />
                    Add member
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
                  <TableHead>Status</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => {
                  const fullName = `${m.firstName} ${m.lastName}`.trim();
                  return (
                    <TableRow
                      key={m.id}
                      className="cursor-pointer"
                      onClick={() => openDrawer(m)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={fullName}
                            src={m.profileImage ?? undefined}
                            size="sm"
                          />
                          <div className="leading-tight">
                            <p className="text-sm font-semibold text-foreground">
                              {fullName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {m.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[m.membershipStatus]}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
                          {STATUS_LABEL[m.membershipStatus]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {m.department ? (
                          <Badge variant="outline">{m.department}</Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {m.phone || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {m.joinedAt ? formatDate(m.joinedAt) : "—"}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Dropdown>
                          <DropdownTrigger asChild>
                            <button
                              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                              aria-label={`Actions for ${fullName}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownTrigger>
                          <DropdownContent>
                            <DropdownItem
                              icon={Users}
                              onSelect={() => openDrawer(m)}
                            >
                              View profile
                            </DropdownItem>
                            {canEdit && (
                              <DropdownItem
                                icon={Pencil}
                                onSelect={() => setEditing(m)}
                              >
                                Edit
                              </DropdownItem>
                            )}
                            {canDelete && (
                              <>
                                <DropdownSeparator />
                                <DropdownItem
                                  icon={Trash2}
                                  destructive
                                  onSelect={() => setDeleting(m)}
                                >
                                  Remove
                                </DropdownItem>
                              </>
                            )}
                          </DropdownContent>
                        </Dropdown>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && members.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of <span className="font-semibold text-foreground">{total}</span>{" "}
              members
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || isRefetching}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {pageWindow(page, totalPages).map((p, i, arr) => {
                const gap = i > 0 && p - arr[i - 1] > 1;
                return (
                  <React.Fragment key={p}>
                    {gap && (
                      <span className="px-1 text-xs text-muted-foreground">
                        …
                      </span>
                    )}
                    <Button
                      size="icon-sm"
                      variant={p === page ? "primary" : "ghost"}
                      onClick={() => setPage(p)}
                      disabled={isRefetching}
                    >
                      {p}
                    </Button>
                  </React.Fragment>
                );
              })}
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || isRefetching}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add member */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a new member"
        description="Create a member record in your church directory."
        size="lg"
        bodyClassName="px-6 pt-5 pb-0"
      >
        <MemberForm
          onSubmit={handleCreate}
          onCancel={() => setAddOpen(false)}
          submitLabel="Add member"
        />
      </Modal>

      {/* Edit member */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit member"
        description={
          editing
            ? `Update ${editing.firstName} ${editing.lastName}'s details.`
            : undefined
        }
        size="lg"
        bodyClassName="px-6 pt-5 pb-0"
      >
        {editing && (
          <MemberForm
            member={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            submitLabel="Save changes"
            onImageUploaded={(fresh) => {
              if (selected?.id === fresh.id) {
                setSelected(fresh);
                setDetail(fresh);
              }
              void reloadAll();
            }}
          />
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => (deleteBusy ? undefined : setDeleting(null))}
        title="Remove member"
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
                  Removing…
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Remove member
                </>
              )}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Remove{" "}
          <span className="font-semibold text-foreground">
            {deleting ? `${deleting.firstName} ${deleting.lastName}` : ""}
          </span>{" "}
          from your directory? This is a soft-delete — the record is retained
          and can be recovered by an administrator.
        </p>
      </Modal>

      {/* Member detail drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={closeDrawer}
        width="max-w-lg"
        title={
          drawerMember
            ? `${drawerMember.firstName} ${drawerMember.lastName}`
            : "Member"
        }
        description="Member profile"
        footer={
          drawerMember && (canEdit || canDelete) ? (
            <>
              {canDelete && (
                <Button
                  variant="outline"
                  onClick={() => setDeleting(drawerMember)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              )}
              {canEdit && (
                <Button
                  variant="primary"
                  onClick={() => setEditing(drawerMember)}
                >
                  <Pencil className="h-4 w-4" />
                  Edit member
                </Button>
              )}
            </>
          ) : undefined
        }
      >
        {drawerMember && (
          <MemberDetail member={drawerMember} loading={detailLoading} />
        )}
      </Drawer>
    </div>
  );
}
