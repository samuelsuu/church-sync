/**
 * Zod validation schemas for the attendance forms — member check-in and
 * editing an existing record. Field names match the API payloads.
 */

import { z } from "zod";
import { ATTENDANCE_STATUSES } from "@/types/attendance";

const notesField = z
  .string()
  .trim()
  .max(500, "Keep notes under 500 characters.")
  .optional();

/**
 * `checkInTime` comes from an `<input type="datetime-local">`, so it is a
 * local `YYYY-MM-DDTHH:MM` string (or blank). The form converts it to ISO
 * before sending.
 */
const checkInTimeField = z.string().optional();

/** `POST /api/attendance/check-in` */
export const checkInSchema = z.object({
  serviceId: z.string().min(1, "Select a service."),
  memberId: z.string().min(1, "Select a member."),
  attendanceStatus: z.enum(ATTENDANCE_STATUSES),
  checkInTime: checkInTimeField,
  notes: notesField,
});

export type CheckInValues = z.infer<typeof checkInSchema>;

/** `PATCH /api/attendance/{id}` — status, time, and notes are editable. */
export const attendanceEditSchema = z.object({
  attendanceStatus: z.enum(ATTENDANCE_STATUSES),
  checkInTime: checkInTimeField,
  notes: notesField,
});

export type AttendanceEditValues = z.infer<typeof attendanceEditSchema>;
