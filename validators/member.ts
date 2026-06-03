/**
 * Zod validation schema for the member create/edit form.
 *
 * One schema serves both `POST /api/members` and `PATCH /api/members/{id}`:
 * the edit form pre-fills every field, and PATCH happily accepts a full body.
 *
 * Optional fields use empty string as their "blank" value (that's what HTML
 * inputs/selects produce); `toMemberPayload` converts blanks to omitted keys
 * before the request is sent.
 */

import { z } from "zod";
import {
  GENDERS,
  MARITAL_STATUSES,
  MEMBERSHIP_STATUSES,
} from "@/types/members";

/** Optional text field — trims, allows blank, caps length. */
const optionalText = (max: number) =>
  z.string().trim().max(max, `That value is too long.`).optional();

/** Optional `<input type="date">` value — blank or strict `YYYY-MM-DD`. */
const optionalDate = z
  .union([
    z.literal(""),
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date picker (YYYY-MM-DD)."),
  ])
  .optional();

/** Optional enum field — blank string means "not specified". */
const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.literal(""), z.enum(values)]).optional();

export const memberFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required.")
    .max(80, "That name is too long."),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required.")
    .max(80, "That name is too long."),

  email: z
    .union([z.literal(""), z.email("Enter a valid email address.")])
    .optional(),
  phone: optionalText(32),

  gender: optionalEnum(GENDERS),
  maritalStatus: optionalEnum(MARITAL_STATUSES),

  // Required — every member has a standing; the form defaults it to ACTIVE.
  membershipStatus: z.enum(MEMBERSHIP_STATUSES),

  department: optionalText(80),
  address: optionalText(255),

  dateOfBirth: optionalDate,
  joinedAt: optionalDate,

  profileImage: z
    .union([
      z.literal(""),
      z.url("Enter a valid image URL.").max(2048, "That URL is too long."),
    ])
    .optional(),

  emergencyContact: optionalText(120),
  emergencyPhone: optionalText(32),
  notes: optionalText(1000),
});

export type MemberFormValues = z.infer<typeof memberFormSchema>;
