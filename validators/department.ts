/**
 * Zod validation schemas for the department forms — the department itself
 * and the "add member to department" action. Field names match the API
 * payloads so backend field-errors map onto the inputs.
 */

import { z } from "zod";
import { DEPARTMENT_ROLES } from "@/types/departments";

/** `POST` / `PATCH /api/departments` */
export const departmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Give the department a name.")
    .max(80, "That name is too long."),
  description: z
    .string()
    .trim()
    .max(500, "Keep the description under 500 characters.")
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Pick a color."),
  icon: z.string().min(1, "Pick an icon."),
  /** The department leader's member id — optional, blank means "unassigned". */
  leaderId: z.string().optional(),
  isActive: z.boolean(),
});

export type DepartmentFormValues = z.infer<typeof departmentFormSchema>;

/** `POST /api/departments/{id}/members` */
export const departmentMemberSchema = z.object({
  memberId: z.string().min(1, "Select a member."),
  role: z.enum(DEPARTMENT_ROLES),
});

export type DepartmentMemberValues = z.infer<typeof departmentMemberSchema>;
