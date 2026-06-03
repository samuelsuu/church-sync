"use client";

/**
 * DepartmentMembersDrawer — manages a department's member roster.
 *
 *   • List   — GET    /api/departments/{id}/members
 *   • Add    — POST   /api/departments/{id}/members
 *   • Role   — PATCH  /api/departments/{id}/members/{memberId}
 *   • Remove — DELETE /api/departments/{id}/members/{memberId}
 */

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/section";
import { Label, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MemberPicker } from "@/components/members/member-picker";
import { useDepartmentMembers } from "@/hooks";
import { departmentsService } from "@/services/departments-service";
import { getErrorMessage } from "@/lib/errors";
import { titleCase } from "@/lib/utils";
import { DEPARTMENT_ROLES, type Department } from "@/types/departments";

interface DepartmentMembersDrawerProps {
  department: Department | null;
  onClose: () => void;
  canManage: boolean;
  /** Called after the roster changes, so the host can refresh member counts. */
  onChanged?: () => void;
}

export function DepartmentMembersDrawer({
  department,
  onClose,
  canManage,
  onChanged,
}: DepartmentMembersDrawerProps) {
  const [pageNum, setPageNum] = React.useState(1);
  const { page, isLoading, error, refetch } = useDepartmentMembers(
    department?.id ?? null,
    pageNum,
  );

  // Add-member form state.
  const [addMemberId, setAddMemberId] = React.useState("");
  const [addRole, setAddRole] = React.useState<string>("MEMBER");
  const [addBusy, setAddBusy] = React.useState(false);
  const [pickerKey, setPickerKey] = React.useState(0);

  // Per-row busy state.
  const [rowBusy, setRowBusy] = React.useState<string | null>(null);

  // Reset to the first page whenever a different department is opened.
  React.useEffect(() => {
    setPageNum(1);
    setAddMemberId("");
    setAddRole("MEMBER");
  }, [department?.id]);

  const members = page?.items ?? [];
  const total = page?.total ?? 0;
  const totalPages = page?.totalPages ?? 1;

  async function syncCounts() {
    await refetch();
    onChanged?.();
  }

  async function handleAdd() {
    if (!department || !addMemberId) {
      toast.error("Select a member to add.");
      return;
    }
    setAddBusy(true);
    try {
      await departmentsService.addMember(department.id, {
        memberId: addMemberId,
        role: addRole,
      });
      toast.success("Member added to the department.");
      setAddMemberId("");
      setAddRole("MEMBER");
      setPickerKey((k) => k + 1); // remount the picker to clear it
      await syncCounts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAddBusy(false);
    }
  }

  async function handleRoleChange(memberId: string, role: string) {
    if (!department) return;
    setRowBusy(memberId);
    try {
      await departmentsService.updateMemberRole(department.id, memberId, {
        role,
      });
      toast.success("Role updated.");
      await refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRowBusy(null);
    }
  }

  async function handleRemove(memberId: string, name: string) {
    if (!department) return;
    setRowBusy(memberId);
    try {
      await departmentsService.removeMember(department.id, memberId);
      toast.success(`${name} removed from the department.`);
      await syncCounts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRowBusy(null);
    }
  }

  return (
    <Drawer
      open={Boolean(department)}
      onClose={onClose}
      width="max-w-lg"
      title={department ? `${department.name} · Members` : "Members"}
      description={
        total > 0 ? `${total} on the roster` : "Manage this team's roster"
      }
    >
      {department && (
        <div className="space-y-5">
          {/* Add member */}
          {canManage && (
            <div className="rounded-2xl border border-border bg-surface-muted/40 p-3.5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Add a member
              </p>
              <MemberPicker
                key={pickerKey}
                placeholder="Search the directory…"
                onSelect={(m) => setAddMemberId(m?.id ?? "")}
              />
              <div className="mt-3 flex items-end gap-2">
                <div className="flex-1 space-y-1">
                  <Label htmlFor="dm-role">Role</Label>
                  <Select
                    id="dm-role"
                    value={addRole}
                    onChange={(e) => setAddRole(e.target.value)}
                  >
                    {DEPARTMENT_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {titleCase(r)}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  variant="primary"
                  onClick={() => void handleAdd()}
                  disabled={addBusy || !addMemberId}
                >
                  {addBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  Add
                </Button>
              </div>
            </div>
          )}

          {/* Roster */}
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={AlertTriangle}
              title="Couldn't load members"
              description={error}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void refetch()}
                >
                  Try again
                </Button>
              }
            />
          ) : members.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No members yet"
              description={
                canManage
                  ? "Add the first member to this team above."
                  : "This team has no members on its roster."
              }
            />
          ) : (
            <ul className="space-y-2">
              {members.map((dm) => {
                const name = dm.member
                  ? `${dm.member.firstName} ${dm.member.lastName}`.trim()
                  : "Unknown member";
                const busy = rowBusy === dm.memberId;
                return (
                  <li
                    key={dm.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
                  >
                    <Avatar name={name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Joined {new Date(dm.joinedAt).toLocaleDateString()}
                      </p>
                    </div>
                    {canManage ? (
                      <>
                        <Select
                          value={
                            DEPARTMENT_ROLES.includes(
                              dm.role as (typeof DEPARTMENT_ROLES)[number],
                            )
                              ? dm.role
                              : "MEMBER"
                          }
                          onChange={(e) =>
                            void handleRoleChange(dm.memberId, e.target.value)
                          }
                          disabled={busy}
                          className="h-8 w-32"
                        >
                          {DEPARTMENT_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {titleCase(r)}
                            </option>
                          ))}
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => void handleRemove(dm.memberId, name)}
                          disabled={busy}
                          aria-label={`Remove ${name}`}
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 text-danger" />
                          )}
                        </Button>
                      </>
                    ) : (
                      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {titleCase(dm.role)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Pagination */}
          {!isLoading && !error && members.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Page {pageNum} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                  disabled={pageNum <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() =>
                    setPageNum((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={pageNum >= totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
