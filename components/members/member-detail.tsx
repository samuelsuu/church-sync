"use client";

/**
 * MemberDetail — the read-only profile shown inside the members drawer.
 * Fed by `GET /api/members/{id}`, with the clicked list row as the instant
 * fallback while the fresh copy loads.
 */

import type { ComponentType } from "react";
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  StickyNote,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Member, MembershipStatus } from "@/types/members";

const STATUS_VARIANT: Record<MembershipStatus, BadgeProps["variant"]> = {
  ACTIVE: "success",
  INACTIVE: "default",
  VISITOR: "info",
  NEW_CONVERT: "accent",
};

const STATUS_LABEL: Record<MembershipStatus, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  VISITOR: "Visitor",
  NEW_CONVERT: "New convert",
};

const titleCase = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

function Field({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: string | null;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium text-foreground">
        {value && value.trim() ? value : "—"}
      </p>
    </div>
  );
}

export function MemberDetail({
  member,
  loading,
}: {
  member: Member;
  loading?: boolean;
}) {
  const fullName = `${member.firstName} ${member.lastName}`.trim();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-gradient-to-br from-primary-soft to-accent-soft p-4">
        <Avatar
          name={fullName}
          src={member.profileImage ?? undefined}
          size="xl"
        />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-foreground">
            {fullName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {member.department || "No department"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge variant={STATUS_VARIANT[member.membershipStatus]}>
              {STATUS_LABEL[member.membershipStatus]}
            </Badge>
            {member.gender && (
              <Badge variant="outline">{titleCase(member.gender)}</Badge>
            )}
            {member.maritalStatus && (
              <Badge variant="outline">
                {titleCase(member.maritalStatus)}
              </Badge>
            )}
            {loading && (
              <span className="text-[11px] text-muted-foreground">
                Refreshing…
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Email" value={member.email} icon={Mail} />
        <Field label="Phone" value={member.phone} icon={Phone} />
        <Field
          label="Date of birth"
          value={member.dateOfBirth ? formatDate(member.dateOfBirth) : null}
          icon={CalendarDays}
        />
        <Field
          label="Joined"
          value={member.joinedAt ? formatDate(member.joinedAt) : null}
          icon={CalendarDays}
        />
        <div className="col-span-2">
          <Field label="Address" value={member.address} icon={MapPin} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Emergency contact
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Field
            label="Contact"
            value={member.emergencyContact}
            icon={ShieldAlert}
          />
          <Field
            label="Phone"
            value={member.emergencyPhone}
            icon={Phone}
          />
        </div>
      </div>

      {member.notes && member.notes.trim() && (
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <StickyNote className="h-3 w-3" />
            Notes
          </p>
          <p className="mt-2 whitespace-pre-wrap rounded-xl border border-border bg-surface-muted/50 p-3 text-sm text-foreground">
            {member.notes}
          </p>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">
        Member ID {member.id}
        {member.createdAt
          ? ` · Added ${formatDate(member.createdAt)}`
          : ""}
      </p>
    </div>
  );
}

export { STATUS_VARIANT, STATUS_LABEL };
