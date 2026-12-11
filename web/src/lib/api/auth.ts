import { apiRequest } from "./client";
import type {
  AuthResponse,
  LoginPayload,
  MeResponse,
  OAuthProvider,
  OAuthRedirectResponse,
  RegisterPayload,
  User,
} from "./types";

/**
 * Register a new user account without requiring CPF and receive a Bearer token.
 */
export async function registerAccount(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: payload,
    clearOnUnauthorized: false,
  });
}

/**
 * Authenticate a user account via email and password.
 */
export async function loginAccount(
  payload: LoginPayload,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: payload,
    clearOnUnauthorized: false,
  });
}

/**
 * Load the authenticated host profile using the active Sanctum token.
 */
export async function fetchCurrentUser(token?: string): Promise<User> {
  const response = await apiRequest<MeResponse>("/auth/me", {
    method: "GET",
    token,
  });

  return response.user;
}

/**
 * Revoke the active Sanctum token on the backend.
 */
export async function logoutAccount(): Promise<void> {
  await apiRequest<void>("/auth/logout", {
    method: "POST",
  });
}

/**
 * Request the authorization URL for an external OAuth provider.
 */
export async function requestOAuthRedirect(
  provider: OAuthProvider,
): Promise<OAuthRedirectResponse> {
  return apiRequest<OAuthRedirectResponse>(
    `/auth/oauth/${provider}/redirect`,
    {
      method: "GET",
    },
  );
}
