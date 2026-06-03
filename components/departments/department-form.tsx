"use client";

/**
 * DepartmentForm — the reusable create/edit form for a church department.
 *
 * The parent owns the mutation via `onSubmit`; the form maps backend field
 * errors onto the inputs and keeps the modal open on failure.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  departmentFormSchema,
  type DepartmentFormValues,
} from "@/validators/department";
import { getErrorMessage, isApiError } from "@/lib/errors";
import type {
  CreateDepartmentPayload,
  Department,
} from "@/types/departments";
import { Button } from "@/components/ui/button";
import { Input, Label, Switch, Textarea } from "@/components/ui/input";
import { MemberPicker } from "@/components/members/member-picker";
import { cn } from "@/lib/utils";
import {
  COLOR_OPTIONS,
  DEFAULT_DEPARTMENT_COLOR,
  getDepartmentIcon,
  ICON_OPTIONS,
} from "./department-icons";

/* -------------------------------------------------------------------------- */
/*  Form ⇆ API mappers                                                        */
/* -------------------------------------------------------------------------- */

const HEX = /^#[0-9A-Fa-f]{6}$/;

const EMPTY_VALUES: DepartmentFormValues = {
  name: "",
  description: "",
  color: DEFAULT_DEPARTMENT_COLOR,
  icon: "users",
  leaderId: "",
  isActive: true,
};

const FIELD_KEYS = Object.keys(EMPTY_VALUES) as (keyof DepartmentFormValues)[];

export function departmentToFormValues(
  department: Department,
): DepartmentFormValues {
  return {
    name: department.name,
    description: department.description ?? "",
    color:
      department.color && HEX.test(department.color)
        ? department.color
        : DEFAULT_DEPARTMENT_COLOR,
    icon: department.icon ?? "users",
    leaderId: department.leaderId ?? "",
    isActive: department.isActive,
  };
}

/** Converts form values to an API payload (blank optionals are omitted). */
export function toDepartmentPayload(
  values: DepartmentFormValues,
): CreateDepartmentPayload {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || undefined,
    color: values.color,
    icon: values.icon,
    leaderId: values.leaderId || undefined,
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

interface DepartmentFormProps {
  department?: Department;
  onSubmit: (values: DepartmentFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

export function DepartmentForm({
  department,
  onSubmit,
  onCancel,
  submitLabel,
}: DepartmentFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: department
      ? departmentToFormValues(department)
      : EMPTY_VALUES,
  });

  const color = watch("color");
  const icon = watch("icon");
  const name = watch("name");
  const PreviewIcon = getDepartmentIcon(icon);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          if ((FIELD_KEYS as string[]).includes(field)) {
            setError(field as keyof DepartmentFormValues, { message });
          }
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {/* Live preview */}
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-muted/50 p-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-soft"
          style={{ backgroundColor: color }}
        >
          <PreviewIcon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {name || "New department"}
          </p>
          <p className="text-xs text-muted-foreground">Live preview</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="d-name">Department name</Label>
        <Input
          id="d-name"
          placeholder="Choir"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="d-description">Description</Label>
        <Textarea
          id="d-description"
          rows={2}
          placeholder="What this team does and who it's for…"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="space-y-1.5">
        <Label>Color</Label>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() =>
                setValue("color", c, { shouldValidate: true, shouldDirty: true })
              }
              style={{ backgroundColor: c }}
              className={cn(
                "h-8 w-8 rounded-lg transition-transform hover:scale-110",
                color === c &&
                  "ring-2 ring-foreground ring-offset-2 ring-offset-surface",
              )}
            />
          ))}
        </div>
        <FieldError message={errors.color?.message} />
      </div>

      <div className="space-y-1.5">
        <Label>Icon</Label>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ICON_OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() =>
                setValue("icon", value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl border p-2 transition-colors",
                icon === value
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border text-muted-foreground hover:bg-surface-muted",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
        <FieldError message={errors.icon?.message} />
      </div>

      <div className="space-y-1.5">
        <Label>Department leader</Label>
        <MemberPicker
          defaultMember={department?.leader ?? undefined}
          error={errors.leaderId?.message}
          placeholder="Search for the team leader (optional)…"
          onSelect={(member) =>
            setValue("leaderId", member?.id ?? "", { shouldDirty: true })
          }
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/50 px-3.5 py-3">
        <div>
          <p className="text-sm font-medium text-foreground">Active</p>
          <p className="text-xs text-muted-foreground">
            Inactive departments are hidden from sign-up flows.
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
