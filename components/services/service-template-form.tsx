"use client";

/**
 * ServiceTemplateForm — the reusable create/edit form for a recurring
 * service template. Used by the "New template" and "Edit template" modals.
 *
 * The parent owns the mutation via `onSubmit`; the form maps backend field
 * errors onto the inputs and keeps the modal open on failure.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  serviceTemplateFormSchema,
  type ServiceTemplateFormValues,
} from "@/validators/service-template";
import { getErrorMessage, isApiError } from "@/lib/errors";
import { titleCase } from "@/lib/utils";
import {
  DAY_OF_WEEK_OPTIONS,
  SERVICE_TYPES,
  type CreateServiceTemplatePayload,
  type ServiceTemplate,
  type ServiceType,
} from "@/types/service-templates";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Switch } from "@/components/ui/input";

/* -------------------------------------------------------------------------- */
/*  Form ⇆ API mappers                                                        */
/* -------------------------------------------------------------------------- */

const EMPTY_VALUES: ServiceTemplateFormValues = {
  title: "",
  serviceType: "SUNDAY_SERVICE",
  dayOfWeek: 0,
  startTime: "09:00",
  endTime: "11:00",
  location: "",
  isActive: true,
};

const FIELD_KEYS = Object.keys(
  EMPTY_VALUES,
) as (keyof ServiceTemplateFormValues)[];

/** Prefills the form from an existing template (for the edit modal). */
export function templateToFormValues(
  template: ServiceTemplate,
): ServiceTemplateFormValues {
  const type = template.serviceType as ServiceType;
  const day = Number(template.dayOfWeek);
  return {
    title: template.title,
    serviceType: SERVICE_TYPES.includes(type) ? type : "SUNDAY_SERVICE",
    dayOfWeek: Number.isInteger(day) && day >= 0 && day <= 6 ? day : 0,
    startTime: template.startTime.slice(0, 5),
    endTime: template.endTime.slice(0, 5),
    location: template.location ?? "",
    isActive: template.isActive,
  };
}

/** Converts form values to an API payload (blank location is omitted). */
export function toTemplatePayload(
  values: ServiceTemplateFormValues,
): CreateServiceTemplatePayload {
  const location = values.location?.trim();
  return {
    title: values.title.trim(),
    serviceType: values.serviceType,
    dayOfWeek: values.dayOfWeek,
    startTime: values.startTime,
    endTime: values.endTime,
    location: location ? location : undefined,
    isActive: values.isActive,
  };
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-danger">{message}</p>;
}

interface ServiceTemplateFormProps {
  /** Existing template to edit, or omit for a blank create form. */
  template?: ServiceTemplate;
  /** Performs the mutation. Should throw `ApiError` on failure. */
  onSubmit: (values: ServiceTemplateFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

export function ServiceTemplateForm({
  template,
  onSubmit,
  onCancel,
  submitLabel,
}: ServiceTemplateFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServiceTemplateFormValues>({
    resolver: zodResolver(serviceTemplateFormSchema),
    defaultValues: template
      ? templateToFormValues(template)
      : EMPTY_VALUES,
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          if ((FIELD_KEYS as string[]).includes(field)) {
            setError(field as keyof ServiceTemplateFormValues, { message });
          }
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="st-title">Template title</Label>
        <Input
          id="st-title"
          placeholder="Sunday First Service"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
        />
        <FieldError message={errors.title?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="st-serviceType">Service type</Label>
          <Select id="st-serviceType" {...register("serviceType")}>
            {SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>
                {titleCase(t)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="st-dayOfWeek">Recurs every</Label>
          <Select
            id="st-dayOfWeek"
            {...register("dayOfWeek", { setValueAs: (v) => Number(v) })}
          >
            {DAY_OF_WEEK_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="st-startTime">Start time</Label>
          <Input
            id="st-startTime"
            type="time"
            aria-invalid={Boolean(errors.startTime)}
            {...register("startTime")}
          />
          <FieldError message={errors.startTime?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="st-endTime">End time</Label>
          <Input
            id="st-endTime"
            type="time"
            aria-invalid={Boolean(errors.endTime)}
            {...register("endTime")}
          />
          <FieldError message={errors.endTime?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="st-location">Location</Label>
        <Input
          id="st-location"
          placeholder="Main Auditorium"
          aria-invalid={Boolean(errors.location)}
          {...register("location")}
        />
        <FieldError message={errors.location?.message} />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/50 px-3.5 py-3">
        <div>
          <p className="text-sm font-medium text-foreground">Active</p>
          <p className="text-xs text-muted-foreground">
            Only active templates generate upcoming occurrences.
          </p>
        </div>
        <Switch {...register("isActive")} />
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
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
