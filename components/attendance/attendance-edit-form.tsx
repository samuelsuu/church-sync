"use client";

/**
 * AttendanceEditForm — edits an existing attendance record
 * (`PATCH /api/attendance/{id}`). Member and service are fixed once recorded,
 * so only status, check-in time, and notes are editable.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  attendanceEditSchema,
  type AttendanceEditValues,
} from "@/validators/attendance";
import { getErrorMessage, isApiError } from "@/lib/errors";
import {
  ATTENDANCE_STATUSES,
  type AttendanceRecord,
  type AttendanceStatus,
  type UpdateAttendancePayload,
} from "@/types/attendance";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { statusLabel } from "./attendance-status";

/** Converts a stored ISO datetime to a `datetime-local` value. */
function isoToLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/** Converts edit-form values into the update API payload. */
export function toUpdateAttendancePayload(
  values: AttendanceEditValues,
): UpdateAttendancePayload {
  return {
    attendanceStatus: values.attendanceStatus,
    checkInTime: values.checkInTime
      ? new Date(values.checkInTime).toISOString()
      : undefined,
    notes: values.notes?.trim() || undefined,
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-danger">{message}</p>;
}

interface AttendanceEditFormProps {
  record: AttendanceRecord;
  onSubmit: (values: AttendanceEditValues) => Promise<void>;
  onCancel: () => void;
}

export function AttendanceEditForm({
  record,
  onSubmit,
  onCancel,
}: AttendanceEditFormProps) {
  const status = record.attendanceStatus as AttendanceStatus;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AttendanceEditValues>({
    resolver: zodResolver(attendanceEditSchema),
    defaultValues: {
      attendanceStatus: ATTENDANCE_STATUSES.includes(status)
        ? status
        : "PRESENT",
      checkInTime: isoToLocal(record.checkInTime),
      notes: record.notes ?? "",
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (["attendanceStatus", "checkInTime", "notes"].includes(field)) {
            setError(field as keyof AttendanceEditValues, { message });
          }
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  const memberName = record.member
    ? `${record.member.firstName} ${record.member.lastName}`
    : "this member";

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="rounded-xl border border-border bg-surface-muted/50 p-3 text-sm">
        <span className="font-semibold text-foreground">{memberName}</span>
        <span className="text-muted-foreground">
          {" "}
          · {record.service?.title ?? "Service"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ae-status">Status</Label>
          <Select id="ae-status" {...register("attendanceStatus")}>
            {ATTENDANCE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ae-time">Check-in time</Label>
          <Input
            id="ae-time"
            type="datetime-local"
            aria-invalid={Boolean(errors.checkInTime)}
            {...register("checkInTime")}
          />
          <FieldError message={errors.checkInTime?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ae-notes">Notes</Label>
        <Textarea
          id="ae-notes"
          rows={2}
          aria-invalid={Boolean(errors.notes)}
          {...register("notes")}
        />
        <FieldError message={errors.notes?.message} />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
