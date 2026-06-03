"use client";

/**
 * CheckInForm — records a member's attendance for a service
 * (`POST /api/attendance/check-in`).
 *
 * The service list is loaded on mount; the member is chosen with the
 * searchable `MemberPicker`. The parent owns the mutation via `onSubmit`.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { checkInSchema, type CheckInValues } from "@/validators/attendance";
import { getErrorMessage, isApiError } from "@/lib/errors";
import { servicesService } from "@/services/services-service";
import { formatDate } from "@/lib/utils";
import {
  ATTENDANCE_STATUSES,
  type CheckInPayload,
} from "@/types/attendance";
import type { Service } from "@/types/services";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { MemberPicker } from "@/components/members/member-picker";
import { statusLabel } from "./attendance-status";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

/** Current local time as a `YYYY-MM-DDTHH:MM` value for `datetime-local`. */
function nowLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/** Converts form values into the check-in API payload. */
export function toCheckInPayload(values: CheckInValues): CheckInPayload {
  return {
    serviceId: values.serviceId,
    memberId: values.memberId,
    attendanceStatus: values.attendanceStatus,
    // `datetime-local` is local time — normalize to an ISO instant.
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

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface CheckInFormProps {
  /** Performs the mutation. Should throw `ApiError` on failure. */
  onSubmit: (values: CheckInValues) => Promise<void>;
  onCancel: () => void;
  /** Pre-selects a service (e.g. checking in from a specific service). */
  defaultServiceId?: string;
}

export function CheckInForm({
  onSubmit,
  onCancel,
  defaultServiceId,
}: CheckInFormProps) {
  const [services, setServices] = React.useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = React.useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckInValues>({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      serviceId: defaultServiceId ?? "",
      memberId: "",
      attendanceStatus: "PRESENT",
      checkInTime: nowLocal(),
      notes: "",
    },
  });

  // Load recent services for the picker.
  React.useEffect(() => {
    let cancelled = false;
    servicesService
      .list({ limit: 50, sortBy: "serviceDate", sortOrder: "desc" })
      .then((p) => {
        if (!cancelled) setServices(p.items);
      })
      .catch(() => {
        if (!cancelled) setServices([]);
      })
      .finally(() => {
        if (!cancelled) setServicesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (
            ["serviceId", "memberId", "attendanceStatus", "checkInTime", "notes"].includes(
              field,
            )
          ) {
            setError(field as keyof CheckInValues, { message });
          }
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="ci-service">Service</Label>
        <Select
          id="ci-service"
          disabled={servicesLoading}
          aria-invalid={Boolean(errors.serviceId)}
          {...register("serviceId")}
        >
          <option value="">
            {servicesLoading ? "Loading services…" : "Select a service"}
          </option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} · {formatDate(s.serviceDate)}
            </option>
          ))}
        </Select>
        <FieldError message={errors.serviceId?.message} />
      </div>

      <div className="space-y-1.5">
        <Label>Member</Label>
        <MemberPicker
          error={errors.memberId?.message}
          onSelect={(member) =>
            setValue("memberId", member?.id ?? "", {
              shouldValidate: true,
            })
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ci-status">Status</Label>
          <Select id="ci-status" {...register("attendanceStatus")}>
            {ATTENDANCE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ci-time">Check-in time</Label>
          <Input
            id="ci-time"
            type="datetime-local"
            aria-invalid={Boolean(errors.checkInTime)}
            {...register("checkInTime")}
          />
          <FieldError message={errors.checkInTime?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ci-notes">Notes</Label>
        <Textarea
          id="ci-notes"
          rows={2}
          placeholder="Optional — e.g. brought a guest, arrived during worship…"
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
              Checking in…
            </>
          ) : (
            "Check in member"
          )}
        </Button>
      </div>
    </form>
  );
}
