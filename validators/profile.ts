/**
 * Zod validation schema for the self-service profile form.
 *
 * Mirrors the editable slice of `PATCH /api/profile`. The avatar is no longer
 * a free-text URL field — it is managed by the dedicated upload endpoint
 * (`POST /api/profile/avatar`) — so the form itself only validates the name.
 * `role` and `churchId` are not editable here; the backend rejects them.
 */

import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "That name is too long."),
});

export type ProfileValues = z.infer<typeof profileSchema>;
