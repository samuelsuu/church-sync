/**
 * Centralized error handling.
 *
 * `ApiError` is the single error type the API layer throws. The backend
 * reports failures as a machine-readable `code` (no user-facing message), so
 * the UI maps that code to a friendly message via `messageForCode`.
 */

export class ApiError extends Error {
  /** HTTP status code. `0` means the request never reached the server. */
  readonly status: number;
  /** Stable, machine-readable code from the backend (e.g. `INVALID_CREDENTIALS`). */
  readonly code: string;
  /** Optional per-field validation messages, keyed by field name. */
  readonly fields?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    code: string,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Maps a backend error code to a message safe to show end users. Codes mirror
 * those returned by the `churchsync-api` auth endpoints.
 */
const CODE_MESSAGES: Record<string, string> = {
  // Transport / client-side
  NETWORK_ERROR:
    "We couldn't reach the server. Check your connection and try again.",
  REQUEST_FAILED: "The request failed. Please try again.",
  // Auth
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
  UNAUTHENTICATED: "Please sign in to continue.",
  INVALID_CREDENTIALS: "The email or password you entered is incorrect.",
  AUTH_STATE_INVALID: "We couldn't verify your session. Please try again.",
  NO_PROFILE: "Your account isn't linked to a church workspace yet.",
  // Registration
  VALIDATION_ERROR: "Please review the highlighted fields and try again.",
  EMAIL_ALREADY_REGISTERED: "An account with that email already exists.",
  CHURCH_EMAIL_ALREADY_REGISTERED:
    "A church with that email address already exists.",
  AUTH_USER_CREATE_FAILED:
    "We couldn't create your account. Please try again.",
  REGISTRATION_FAILED:
    "We couldn't finish creating your workspace. Please try again.",
  // Authorization / generic
  FORBIDDEN: "You don't have permission to perform that action.",
  FORBIDDEN_CROSS_TENANT: "You don't have access to that workspace's data.",
  NOT_FOUND: "We couldn't find what you were looking for.",
  INTERNAL_ERROR: "Something went wrong on our end. Please try again.",
};

/** Resolves a friendly, user-safe message for a backend error code. */
export function messageForCode(code: string): string {
  return CODE_MESSAGES[code] ?? "Something went wrong. Please try again.";
}

/** Maps any thrown value to a message safe to show end users. */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return messageForCode(error.code);
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
