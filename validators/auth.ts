/**
 * Zod validation schemas for the auth forms.
 *
 * These mirror the backend's own schemas (`churchsync-api` → `validators/auth`)
 * so the user gets instant client-side feedback, while the backend still
 * re-validates every request (the client is never trusted).
 *
 * Field names match the backend payload exactly, so backend field-level
 * errors map straight onto the form inputs.
 */

import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*  Reusable field schemas                                                    */
/* -------------------------------------------------------------------------- */

const emailField = z.email("Enter a valid email address.");

/**
 * Strong password policy — matches the backend: at least 10 characters with
 * an uppercase letter, a lowercase letter, and a digit.
 */
const strongPassword = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "Passwords cannot exceed 128 characters.")
  .regex(/[A-Z]/, "Add at least one uppercase letter.")
  .regex(/[a-z]/, "Add at least one lowercase letter.")
  .regex(/[0-9]/, "Add at least one number.");

/* -------------------------------------------------------------------------- */
/*  Login                                                                     */
/* -------------------------------------------------------------------------- */

export const loginSchema = z.object({
  email: emailField,
  // Login only checks presence — strength is enforced at registration.
  password: z.string().min(1, "Enter your password."),
});

export type LoginValues = z.infer<typeof loginSchema>;

/* -------------------------------------------------------------------------- */
/*  Workspace registration                                                    */
/* -------------------------------------------------------------------------- */

export const registerSchema = z.object({
  // The first admin (you)
  fullName: z
    .string()
    .min(2, "Enter your full name.")
    .max(80, "That name is too long."),
  email: emailField, // your personal login email

  // The church workspace
  churchName: z
    .string()
    .min(2, "Enter your church's name.")
    .max(120, "That name is too long."),
  churchEmail: emailField, // the church's public contact email

  password: strongPassword,

  // Optional church contact details
  churchPhone: z
    .string()
    .max(32, "That phone number is too long.")
    .optional(),
  churchAddress: z
    .string()
    .max(255, "That address is too long.")
    .optional(),
});

export type RegisterValues = z.infer<typeof registerSchema>;
