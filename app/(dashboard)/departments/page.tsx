"use client";

/**
 * Departments — wired to the live `/api/departments` endpoints.
 *
 *   • List    — GET    /api/departments       (paginated, searchable)
 *   • Create  — POST   /api/departments        (ADMIN tier or PASTOR)
 *   • Update  — PATCH  /api/departments/{id}
 *   • Delete  — DELETE /api/departments/{id}    (soft-delete)
 *   • Members — the per-department roster, managed in the drawer
 */

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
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
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState, SectionHeader } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DepartmentForm,
  toDepartmentPayload,
} from "@/components/departments/department-form";
import { DepartmentMembersDrawer } from "@/components/departments/department-members-drawer";
import {
  DEFAULT_DEPARTMENT_COLOR,
  getDepartmentIcon,
} from "@/components/departments/department-icons";
import { useDebouncedValue, useDepartments, usePermissions } from "@/hooks";
import { departmentsService } from "@/services/departments-service";
import { getErrorMessage } from "@/lib/errors";
import type { Department } from "@/types/departments";

const LIMIT = 9;

export default function DepartmentsPage() {
  const { can } = usePermissions();
  const canManage = can("departments:manage");

  const [searchInput, setSearchInput] = React.useState("");
  const search = useDebouncedValue(searchInput, 350);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const params = React.useMemo(
    () => ({ page, limit: LIMIT, search: search.trim() || undefined }),
    [page, search],
  );

  const { page: result, isLoading, isRefetching, error, refetch } =
    useDepartments(params);

  const departments = result?.items ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  /* ---- modal / drawer state -------------------------------------------- */
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Department | null>(null);
  const [deleting, setDeleting] = React.useState<Department | null>(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);
  const [managing, setManaging] = React.useState<Department | null>(null);

  /* ---- mutations ------------------------------------------------------- */
  async function handleCreate(
    values: Parameters<typeof toDepartmentPayload>[0],
  ) {
    await departmentsService.create(toDepartmentPayload(values));
    toast.success("Department created.");
    setCreateOpen(false);
    setPage(1);
    await refetch();
  }

  async function handleUpdate(
    values: Parameters<typeof toDepartmentPayload>[0],
  ) {
    if (!editing) return;
    await departmentsService.update(editing.id, toDepartmentPayload(values));
    toast.success("Department updated.");
    setEditing(null);
    await refetch();
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await departmentsService.remove(deleting.id);
      toast.success(`"${deleting.name}" was deleted.`);
      setDeleting(null);
      if (departments.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await refetch();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  }

  const hasFilters = search.trim() !== "";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Teams"
        title="Departments"
        description="Organize your church into teams — each with a leader, a roster, and a clear identity."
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
            {canManage && (
              <Button
                variant="primary"
                size="md"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="h-4 w-4" />
                New department
              </Button>
            )}
          </>
        }
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search departments…"
          className="pl-9"
        />
      </div>

      {/* Grid / states */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Couldn't load departments"
          description={error}
          action={
            <Button variant="primary" size="sm" onClick={() => void refetch()}>
              <RefreshCw className="h-4 w-4" />
              Try again
            </Button>
          }
        />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={hasFilters ? "No departments match" : "No departments yet"}
          description={
            hasFilters
              ? "Try a different search."
              : "Create your first team — Choir, Ushers, Children's ministry — to get organized."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearchInput("")}
              >
                Clear search
              </Button>
            ) : canManage ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="h-4 w-4" />
                New department
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
            isRefetching ? "opacity-60 transition-opacity" : ""
          }`}
        >
          {departments.map((d) => {
            const Icon = getDepartmentIcon(d.icon);
            const color = d.color ?? DEFAULT_DEPARTMENT_COLOR;
            const count = d._count?.members ?? 0;
            const leaderName = d.leader
              ? `${d.leader.firstName} ${d.leader.lastName}`.trim()
              : null;
            return (
              <div
                key={d.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elevated"
              >
                <div className="flex items-start gap-3 p-5">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-soft"
                    style={{ backgroundColor: color }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {d.name}
                      </h3>
                      <Badge variant={d.isActive ? "success" : "default"}>
                        {d.isActive ? "Active" : "Paused"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {d.description || "No description"}
                    </p>
                  </div>
                  {canManage && (
                    <Dropdown>
                      <DropdownTrigger asChild>
                        <button
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                          aria-label={`Actions for ${d.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownTrigger>
                      <DropdownContent>
                        <DropdownItem
                          icon={Users}
                          onSelect={() => setManaging(d)}
                        >
                          Manage members
                        </DropdownItem>
                        <DropdownItem
                          icon={Pencil}
                          onSelect={() => setEditing(d)}
                        >
                          Edit department
                        </DropdownItem>
                        <DropdownSeparator />
                        <DropdownItem
                          icon={Trash2}
                          destructive
                          onSelect={() => setDeleting(d)}
                        >
                          Delete
                        </DropdownItem>
                      </DropdownContent>
                    </Dropdown>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      {count} member{count === 1 ? "" : "s"}
                    </span>
                    {leaderName ? (
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <Avatar name={leaderName} size="xs" />
                        <span className="truncate">{leaderName}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <UserRound className="h-3.5 w-3.5" />
                        No leader
                      </span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setManaging(d)}
                  >
                    Members
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && departments.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Page <span className="font-semibold text-foreground">{page}</span>{" "}
            of {totalPages} ·{" "}
            <span className="font-semibold text-foreground">{total}</span>{" "}
            departments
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

      {/* Create */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New department"
        description="Create a team and give it an identity."
        size="md"
        bodyClassName="px-6 pt-5 pb-6"
      >
        <DepartmentForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          submitLabel="Create department"
        />
      </Modal>

      {/* Edit */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit department"
        description={editing ? `Update "${editing.name}".` : undefined}
        size="md"
        bodyClassName="px-6 pt-5 pb-6"
      >
        {editing && (
          <DepartmentForm
            department={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            submitLabel="Save changes"
          />
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => (deleteBusy ? undefined : setDeleting(null))}
        title="Delete department"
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
                  Delete department
                </>
              )}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Delete the{" "}
          <span className="font-semibold text-foreground">
            {deleting?.name}
          </span>{" "}
          department? It will be soft-deleted and stop appearing in listings.
        </p>
      </Modal>

      {/* Member roster drawer */}
      <DepartmentMembersDrawer
        department={managing}
        onClose={() => setManaging(null)}
        canManage={canManage}
        onChanged={() => void refetch()}
      />
    </div>
  );
}
