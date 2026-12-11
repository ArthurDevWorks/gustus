import { env } from "@/lib/env";
import type { ApiErrorPayload } from "./types";

export const AUTH_TOKEN_STORAGE_KEY = "gustus_auth_token";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  clearOnUnauthorized?: boolean;
}

/**
 * Structured HTTP error returned by the Gustus Laravel API.
 */
export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code?: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

/**
 * Retrieve the persisted Sanctum Bearer token from browser storage.
 */
export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

/**
 * Persist a Sanctum Bearer token in browser storage.
 */
export function setStoredAuthToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
}

/**
 * Remove any persisted Sanctum Bearer token from browser storage.
 */
export function clearStoredAuthToken(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}

/**
 * Execute a typed JSON request against the Gustus V1 REST API.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    token,
    clearOnUnauthorized = true,
    headers: customHeaders,
    ...fetchOptions
  } = options;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${env.apiUrl}${normalizedPath}`;
  const authToken = token !== undefined ? token : getStoredAuthToken();

  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const parsedPayload = (await response
    .json()
    .catch(() => null)) as ApiErrorPayload | T | null;

  if (!response.ok) {
    if (response.status === 401 && clearOnUnauthorized) {
      clearStoredAuthToken();
    }

    const errorBody = (parsedPayload ?? {}) as ApiErrorPayload;
    const message =
      errorBody.message ||
      "Não foi possível concluir a solicitação. Tente novamente.";

    throw new ApiError(message, response.status, errorBody.code, errorBody.errors);
  }

  return parsedPayload as T;
}
