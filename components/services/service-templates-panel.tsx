"use client";

/**
 * ServiceTemplatesPanel — the live recurring-schedule manager, wired to
 * `/api/service-templates`.
 *
 *   • List   — GET  /api/service-templates       (any role except MEMBER)
 *   • Create — POST /api/service-templates        (ADMIN tier — generates
 *              upcoming occurrences immediately)
 *   • Update — PATCH /api/service-templates/{id}  (ADMIN tier)
 *   • Delete — DELETE /api/service-templates/{id} (ADMIN tier)
 */

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  CalendarClock,
  Clock,
  Loader2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Repeat,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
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
import {
  ServiceTemplateForm,
  toTemplatePayload,
} from "./service-template-form";
import { useServiceTemplates, usePermissions } from "@/hooks";
import { serviceTemplatesService } from "@/services/service-templates-service";
import { getErrorMessage } from "@/lib/errors";
import { formatTime, titleCase } from "@/lib/utils";
import {
  DAY_OF_WEEK_LABELS,
  type ServiceTemplate,
} from "@/types/service-templates";

export function ServiceTemplatesPanel({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const { isRole } = usePermissions();
  // Create / update / delete are all ADMIN tier only.
  const canManage = isRole("SUPER_ADMIN", "ADMIN");

  const { templates, isLoading, isRefetching, error, refetch } =
    useServiceTemplates();

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ServiceTemplate | null>(null);
  const [deleting, setDeleting] = React.useState<ServiceTemplate | null>(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);

  async function reload() {
    await refetch();
    // Creating/editing a template materialises occurrences — let the host
    // refresh the occurrences list too.
    onChanged?.();
  }

  async function handleCreate(
    values: Parameters<typeof toTemplatePayload>[0],
  ) {
    await serviceTemplatesService.create(toTemplatePayload(values));
    toast.success("Template created — upcoming services generated.");
    setCreateOpen(false);
    await reload();
  }

  async function handleUpdate(
    values: Parameters<typeof toTemplatePayload>[0],
  ) {
    if (!editing) return;
    await serviceTemplatesService.update(
      editing.id,
      toTemplatePayload(values),
    );
    toast.success("Template updated.");
    setEditing(null);
    await reload();
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await serviceTemplatesService.remove(deleting.id);
      toast.success(`"${deleting.title}" template deleted.`);
      setDeleting(null);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface shadow-soft">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <Repeat className="h-4 w-4 text-primary" />
            Recurring schedule
          </h2>
          <p className="text-xs text-muted-foreground">
            Templates that auto-generate your upcoming services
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
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              New template
            </Button>
          )}
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="space-y-2 p-4 sm:p-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6">
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load templates"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" />
                Try again
              </Button>
            }
          />
        </div>
      ) : templates.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CalendarClock}
            title="No recurring services yet"
            description="Create a template — e.g. every Sunday at 9:00 — and ChurchSync will generate the occurrences for you."
            action={
              canManage ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  New template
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
                <TableHead>Template</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Recurs</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((t) => (
                <TableRow
                  key={t.id}
                  className={canManage ? "cursor-pointer" : ""}
                  onClick={canManage ? () => setEditing(t) : undefined}
                >
                  <TableCell>
                    <p className="text-sm font-semibold text-foreground">
                      {t.title}
                    </p>
                  </TableCell>
                  <TableCell>
                    {t.serviceType ? (
                      <Badge variant="outline">
                        {titleCase(t.serviceType)}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Every {DAY_OF_WEEK_LABELS[t.dayOfWeek] ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(t.startTime)} – {formatTime(t.endTime)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {t.location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {t.location}
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={t.isActive ? "success" : "default"}>
                      {t.isActive ? "Active" : "Paused"}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Dropdown>
                        <DropdownTrigger asChild>
                          <button
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                            aria-label={`Actions for ${t.title}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownTrigger>
                        <DropdownContent>
                          <DropdownItem
                            icon={Pencil}
                            onSelect={() => setEditing(t)}
                          >
                            Edit template
                          </DropdownItem>
                          <DropdownSeparator />
                          <DropdownItem
                            icon={Trash2}
                            destructive
                            onSelect={() => setDeleting(t)}
                          >
                            Delete
                          </DropdownItem>
                        </DropdownContent>
                      </Dropdown>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New recurring template"
        description="Define a service that repeats weekly — occurrences are generated automatically."
        size="md"
      >
        <ServiceTemplateForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          submitLabel="Create template"
        />
      </Modal>

      {/* Edit */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit template"
        description={editing ? `Update "${editing.title}".` : undefined}
        size="md"
      >
        {editing && (
          <ServiceTemplateForm
            template={editing}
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
        title="Delete template"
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
                  Delete template
                </>
              )}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Delete the{" "}
          <span className="font-semibold text-foreground">
            {deleting?.title}
          </span>{" "}
          template? Unused future occurrences are removed — past services keep
          their attendance records.
        </p>
      </Modal>
    </section>
  );
}
