/**
 * Service template types — mirror the `churchsync-api` `/api/service-templates`
 * endpoints.
 *
 * A template is a recurring service definition (e.g. "Sunday First Service,
 * every Sunday 09:00–11:30"). Creating one immediately materialises upcoming
 * `Service` occurrences; the nightly cron keeps generating them.
 *
 * NOTE: the API docs list the endpoints but not the template body shape.
 * The fields below are the conventional weekly-recurrence model and the one
 * place to adjust if the backend differs.
 */

import { SERVICE_TYPES } from "@/types/services";

export { SERVICE_TYPES };
export type { ServiceType } from "@/types/services";

/**
 * Day of the week a weekly template recurs on. The backend expects a number
 * — `0` (Sunday) … `6` (Saturday), the JS `Date.getDay()` convention.
 */
export const DAY_OF_WEEK_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** `{ value, label }` options for the day-of-week selector. */
export const DAY_OF_WEEK_OPTIONS = DAY_OF_WEEK_LABELS.map(
  (label, value) => ({ value, label }),
);

/** A recurring service template, from `GET /api/service-templates`. */
export interface ServiceTemplate {
  id: string;
  churchId: string;
  title: string;
  serviceType: string;
  /** `0` (Sunday) … `6` (Saturday). */
  dayOfWeek: number;
  /** 24h time (`HH:MM`). */
  startTime: string;
  /** 24h time (`HH:MM`). */
  endTime: string;
  location: string | null;
  /** Only active templates generate upcoming occurrences. */
  isActive: boolean;
  createdById?: string;
  /** ISO datetime. */
  createdAt: string;
  updatedAt?: string;
}

/** `POST /api/service-templates` body. */
export interface CreateServiceTemplatePayload {
  title: string;
  serviceType: string;
  /** `0` (Sunday) … `6` (Saturday). */
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location?: string;
  isActive?: boolean;
}

/** `PATCH /api/service-templates/{id}` body — every field is optional. */
export type UpdateServiceTemplatePayload =
  Partial<CreateServiceTemplatePayload>;
