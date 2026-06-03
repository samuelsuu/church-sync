/**
 * Zod validation schema for the recurring service-template form.
 *
 * One schema serves both `POST` and `PATCH /api/service-templates`. Field
 * names match the API payload so backend field-errors map onto inputs.
 */

import { z } from "zod";
import { SERVICE_TYPES } from "@/types/service-templates";

/** Strict `<input type="time">` value — `HH:MM`. */
const timeField = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a valid time.");

export const serviceTemplateFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Give the template a title.")
      .max(120, "That title is too long."),
    serviceType: z.enum(SERVICE_TYPES),
    // 0 (Sunday) … 6 (Saturday) — the backend expects a number.
    dayOfWeek: z
      .number()
      .int("Pick a day of the week.")
      .min(0, "Pick a day of the week.")
      .max(6, "Pick a day of the week."),
    startTime: timeField,
    endTime: timeField,
    location: z
      .string()
      .trim()
      .max(160, "That location is too long.")
      .optional(),
    isActive: z.boolean(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after the start time.",
    path: ["endTime"],
  });

export type ServiceTemplateFormValues = z.infer<
  typeof serviceTemplateFormSchema
>;
