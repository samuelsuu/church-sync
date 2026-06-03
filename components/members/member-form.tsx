"use client";

/**
 * MemberForm — the reusable create/edit form for a church member.
 *
 * Used by both the "Add member" modal (`POST /api/members`) and the "Edit
 * member" modal (`PATCH /api/members/{id}`). The parent owns the mutation and
 * passes it as `onSubmit`; the form maps any backend field errors back onto
 * the inputs and keeps the modal open on failure.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { memberFormSchema, type MemberFormValues } from "@/validators/member";
import { getErrorMessage, isApiError } from "@/lib/errors";
import {
  GENDERS,
  MARITAL_STATUSES,
  MEMBERSHIP_STATUSES,
} from "@/types/members";
import type {
  CreateMemberPayload,
  Member,
  UpdateMemberPayload,
} from "@/types/members";
import { membersService } from "@/services/members-service";
import { useDepartmentOptions } from "@/hooks";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

/* -------------------------------------------------------------------------- */
/*  Form ⇆ API mappers                                                        */
/* -------------------------------------------------------------------------- */

/** Empty-form defaults (a brand-new member starts ACTIVE). */
const EMPTY_VALUES: MemberFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "",
  maritalStatus: "",
  membershipStatus: "ACTIVE",
  department: "",
  address: "",
  dateOfBirth: "",
  joinedAt: "",
  profileImage: "",
  emergencyContact: "",
  emergencyPhone: "",
  notes: "",
};

/** Prefills the form from an existing member (for the edit modal). */
export function memberToFormValues(member: Member): MemberFormValues {
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email ?? "",
    phone: member.phone ?? "",
    gender: member.gender ?? "",
    maritalStatus: member.maritalStatus ?? "",
    membershipStatus: member.membershipStatus,
    department: member.department ?? "",
    address: member.address ?? "",
    // Backend may send a full ISO datetime — the date input wants YYYY-MM-DD.
    dateOfBirth: (member.dateOfBirth ?? "").slice(0, 10),
    joinedAt: (member.joinedAt ?? "").slice(0, 10),
    profileImage: member.profileImage ?? "",
    emergencyContact: member.emergencyContact ?? "",
    emergencyPhone: member.emergencyPhone ?? "",
    notes: member.notes ?? "",
  };
}

/**
 * Converts form values to an API payload — blank optional fields are omitted
 * (so the backend keeps an existing value on PATCH and applies its own
 * defaults on POST).
 */
export function toMemberPayload(
  values: MemberFormValues,
): CreateMemberPayload & UpdateMemberPayload {
  const text = (value: string | undefined) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  };
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: text(values.email),
    phone: text(values.phone),
    gender: values.gender ? values.gender : undefined,
    maritalStatus: values.maritalStatus ? values.maritalStatus : undefined,
    membershipStatus: values.membershipStatus,
    department: text(values.department),
    address: text(values.address),
    dateOfBirth: text(values.dateOfBirth),
    joinedAt: text(values.joinedAt),
    profileImage: text(values.profileImage),
    emergencyContact: text(values.emergencyContact),
    emergencyPhone: text(values.emergencyPhone),
    notes: text(values.notes),
  };
}

/* -------------------------------------------------------------------------- */
/*  UI helpers                                                                */
/* -------------------------------------------------------------------------- */

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-danger">{message}</p>;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </p>
  );
}

const TITLE_CASE = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface MemberFormProps {
  /** Existing member to edit, or omit for a blank create form. */
  member?: Member;
  /** Performs the mutation. Should throw `ApiError` on failure. */
  onSubmit: (values: MemberFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
  /**
   * Called after a successful photo upload (edit mode only) with the freshly
   * re-fetched member, so the host can refresh its list/drawer.
   */
  onImageUploaded?: (member: Member) => void;
}

export function MemberForm({
  member,
  onSubmit,
  onCancel,
  submitLabel,
  onImageUploaded,
}: MemberFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues: member ? memberToFormValues(member) : EMPTY_VALUES,
  });

  const watchedProfileImage = watch("profileImage");
  const photoName =
    `${watch("firstName") ?? ""} ${watch("lastName") ?? ""}`.trim() ||
    (member ? `${member.firstName} ${member.lastName}` : "Member");

  // Departments for the dropdown come from the real `/api/departments` list.
  const { departments, isLoading: departmentsLoading } = useDepartmentOptions();
  const currentDepartment = watch("department");
  // Preserve a member's existing department even if it's no longer in the list.
  const departmentMissing =
    Boolean(currentDepartment) &&
    !departments.some((d) => d.name === currentDepartment);

  /** Uploads a member photo, then syncs the form + host with the fresh record. */
  async function handlePhotoUpload(file: File) {
    if (!member) return;
    await membersService.uploadImage(member.id, file);
    const fresh = await membersService.getById(member.id);
    setValue("profileImage", fresh.profileImage ?? "", { shouldDirty: false });
    onImageUploaded?.(fresh);
  }

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      // Map backend field-level errors back onto the inputs.
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field in EMPTY_VALUES) {
            setError(field as keyof MemberFormValues, { message });
          }
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <SectionLabel>Identity</SectionLabel>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="m-firstName">First name</Label>
          <Input
            id="m-firstName"
            placeholder="John"
            autoComplete="given-name"
            aria-invalid={Boolean(errors.firstName)}
            {...register("firstName")}
          />
          <FieldError message={errors.firstName?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-lastName">Last name</Label>
          <Input
            id="m-lastName"
            placeholder="Doe"
            autoComplete="family-name"
            aria-invalid={Boolean(errors.lastName)}
            {...register("lastName")}
          />
          <FieldError message={errors.lastName?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-email">Email</Label>
          <Input
            id="m-email"
            type="email"
            placeholder="john@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-phone">Phone</Label>
          <Input
            id="m-phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          <FieldError message={errors.phone?.message} />
        </div>
      </div>

      <SectionLabel>Personal details</SectionLabel>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="m-gender">Gender</Label>
          <Select id="m-gender" {...register("gender")}>
            <option value="">Not specified</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {TITLE_CASE(g)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-maritalStatus">Marital status</Label>
          <Select id="m-maritalStatus" {...register("maritalStatus")}>
            <option value="">Not specified</option>
            {MARITAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TITLE_CASE(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-dateOfBirth">Date of birth</Label>
          <Input
            id="m-dateOfBirth"
            type="date"
            aria-invalid={Boolean(errors.dateOfBirth)}
            {...register("dateOfBirth")}
          />
          <FieldError message={errors.dateOfBirth?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-address">Home address</Label>
          <Input
            id="m-address"
            placeholder="1840 Hillside Way, Charlotte NC"
            autoComplete="street-address"
            aria-invalid={Boolean(errors.address)}
            {...register("address")}
          />
          <FieldError message={errors.address?.message} />
        </div>
      </div>

      <SectionLabel>Church membership</SectionLabel>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="m-membershipStatus">Membership status</Label>
          <Select id="m-membershipStatus" {...register("membershipStatus")}>
            {MEMBERSHIP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TITLE_CASE(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-department">Department</Label>
          <Select
            id="m-department"
            disabled={departmentsLoading}
            aria-invalid={Boolean(errors.department)}
            {...register("department")}
          >
            <option value="">
              {departmentsLoading ? "Loading departments…" : "No department"}
            </option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
            {departmentMissing && (
              <option value={currentDepartment}>
                {currentDepartment}
              </option>
            )}
          </Select>
          <FieldError message={errors.department?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-joinedAt">Joined the church</Label>
          <Input
            id="m-joinedAt"
            type="date"
            aria-invalid={Boolean(errors.joinedAt)}
            {...register("joinedAt")}
          />
          <FieldError message={errors.joinedAt?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Member photo</Label>
        {member ? (
          <ImageUpload
            name={photoName}
            value={watchedProfileImage || null}
            shape="rounded"
            uploadLabel="Upload photo"
            onUpload={handlePhotoUpload}
          />
        ) : (
          <>
            <Input
              id="m-profileImage"
              type="url"
              placeholder="https://example.com/photo.jpg"
              aria-invalid={Boolean(errors.profileImage)}
              {...register("profileImage")}
            />
            <FieldError message={errors.profileImage?.message} />
            <p className="text-xs text-muted-foreground">
              Paste an image URL, or upload a photo once the member is created.
            </p>
          </>
        )}
      </div>

      <SectionLabel>Emergency & notes</SectionLabel>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="m-emergencyContact">Emergency contact</Label>
          <Input
            id="m-emergencyContact"
            placeholder="Jane Doe (spouse)"
            aria-invalid={Boolean(errors.emergencyContact)}
            {...register("emergencyContact")}
          />
          <FieldError message={errors.emergencyContact?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-emergencyPhone">Emergency phone</Label>
          <Input
            id="m-emergencyPhone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            aria-invalid={Boolean(errors.emergencyPhone)}
            {...register("emergencyPhone")}
          />
          <FieldError message={errors.emergencyPhone?.message} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="m-notes">Notes</Label>
          <Textarea
            id="m-notes"
            rows={3}
            placeholder="Pastoral notes, prayer requests, follow-ups…"
            aria-invalid={Boolean(errors.notes)}
            {...register("notes")}
          />
          <FieldError message={errors.notes?.message} />
        </div>
      </div>

      {/* Sticky action bar — stays visible while the fields scroll. The
          negative inset bleeds it to the modal panel edges; the host modal
          drops its body's bottom padding so this sits flush. */}
      <div className="sticky bottom-0 z-10 -mx-6 -mb-px flex items-center justify-end gap-2 border-t border-border bg-surface/95 px-6 py-4 backdrop-blur-sm shadow-[0_-10px_24px_-18px_rgb(15_15_30_/_0.4)]">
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
