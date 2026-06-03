/**
 * Centralized HTTP client for the ChurchSync frontend.
 *
 * Built on the native `fetch` API. It speaks the backend's response contract:
 *   • Success → `{ ok: true,  data: T }`            → resolves with `data`
 *   • Failure → `{ ok: false, error: { code, … } }` → throws a typed `ApiError`
 *
 * What it does for you (interceptor-style):
 *   • Request  — injects JSON headers and `credentials: "include"` so the
 *                backend's httpOnly Supabase (`sb-*`) cookies travel with
 *                every request.
 *   • Response — unwraps the `{ ok, data }` envelope, normalizes failures into
 *                `ApiError`, and transparently performs a single token
 *                refresh + retry on a `401`.
 *
 * Tokens live in httpOnly cookies — this client never reads, stores, or
 * attaches them. Requests are same-origin (`next.config.ts` proxies `/api/*`
 * to the backend), so the browser handles cookies automatically.
 */

import { API_BASE_URL } from "@/lib/auth-config";
import { ApiError, messageForCode } from "@/lib/errors";
import type { ApiFailure, ApiSuccess } from "@/types/auth";

type JsonBody = unknown;

interface RequestConfig extends Omit<RequestInit, "body"> {
  body?: JsonBody;
  /**
   * Skip the automatic 401 → refresh → retry flow. Used by the auth
   * endpoints themselves (`/login`, `/register`, `/refresh`, `/logout`) to
   * avoid infinite loops.
   */
  skipAuthRetry?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Session-expiry hook                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Registered once by `AuthProvider`. Invoked when a request fails auth and
 * cannot be recovered by a refresh — lets the app clear state + redirect
 * without this module importing the store or router (avoids a cycle).
 */
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

/* -------------------------------------------------------------------------- */
/*  Refresh de-duplication                                                    */
/* -------------------------------------------------------------------------- */

/** Concurrent 401s share a single in-flight refresh instead of stampeding. */
let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = rawRequest("/api/auth/refresh", { method: "POST" })
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Flattens the backend's Zod validation `details`
 * (`{ fieldErrors: { field: string[] } }`) into `{ field: message }`.
 */
function extractFieldErrors(
  details: unknown,
): Record<string, string> | undefined {
  if (!details || typeof details !== "object") return undefined;
  const fieldErrors = (details as { fieldErrors?: unknown }).fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== "object") return undefined;

  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(
    fieldErrors as Record<string, unknown>,
  )) {
    if (Array.isArray(messages) && typeof messages[0] === "string") {
      result[field] = messages[0];
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

/* -------------------------------------------------------------------------- */
/*  Core request pipeline                                                     */
/* -------------------------------------------------------------------------- */

/** Performs a single fetch and unwraps the envelope. No refresh logic here. */
async function rawRequest<T>(
  path: string,
  config: Omit<RequestConfig, "skipAuthRetry"> = {},
): Promise<T> {
  const { body, headers, ...init } = config;

  // `FormData` bodies (file uploads) must be sent as-is: the browser sets
  // `multipart/form-data` with the correct boundary itself, so we must NOT
  // attach a `Content-Type` or JSON-encode the body.
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      // Request interceptor: always send cookies + JSON headers.
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !isFormData
          ? { "Content-Type": "application/json" }
          : {}),
        ...headers,
      },
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as BodyInit)
            : JSON.stringify(body),
    });
  } catch {
    // fetch only rejects on network failure / aborted connection.
    throw new ApiError(
      messageForCode("NETWORK_ERROR"),
      0,
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiFailure
    | null;

  // Response interceptor: turn any failure into a typed ApiError.
  if (!response.ok || payload?.ok === false) {
    const failure = payload?.ok === false ? payload : null;
    const code = failure?.error.code ?? "REQUEST_FAILED";
    throw new ApiError(
      messageForCode(code),
      response.status || 0,
      code,
      extractFieldErrors(failure?.error.details),
    );
  }

  // Success envelope: `{ ok: true, data }`. `data` may be absent (e.g. logout).
  return (payload?.ok ? payload.data : undefined) as T;
}

/** Public request entrypoint — adds the 401 refresh-and-retry interceptor. */
async function request<T>(
  path: string,
  config: RequestConfig = {},
): Promise<T> {
  const { skipAuthRetry = false, ...rest } = config;
  try {
    return await rawRequest<T>(path, rest);
  } catch (error) {
    const recoverable =
      error instanceof ApiError && error.status === 401 && !skipAuthRetry;

    if (!recoverable) throw error;

    // Attempt one shared refresh, then replay the original request once.
    const refreshed = await refreshSession();
    if (refreshed) {
      return rawRequest<T>(path, rest);
    }

    onSessionExpired?.();
    throw new ApiError(
      messageForCode("SESSION_EXPIRED"),
      401,
      "SESSION_EXPIRED",
    );
  }
}

/* -------------------------------------------------------------------------- */
/*  Public API                                                                */
/* -------------------------------------------------------------------------- */

export const apiClient = {
  get: <T>(path: string, config?: RequestConfig) =>
    request<T>(path, { ...config, method: "GET" }),

  post: <T>(path: string, body?: JsonBody, config?: RequestConfig) =>
    request<T>(path, { ...config, method: "POST", body }),

  put: <T>(path: string, body?: JsonBody, config?: RequestConfig) =>
    request<T>(path, { ...config, method: "PUT", body }),

  patch: <T>(path: string, body?: JsonBody, config?: RequestConfig) =>
    request<T>(path, { ...config, method: "PATCH", body }),

  delete: <T>(path: string, config?: RequestConfig) =>
    request<T>(path, { ...config, method: "DELETE" }),
};
