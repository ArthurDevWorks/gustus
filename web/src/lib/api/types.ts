/**
 * Shared TypeScript contracts mirroring Laravel V1 API Resources.
 */

export interface CitySummary {
  id: number;
  name: string;
  state_uf: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  city_id: number | null;
  city: CitySummary | null;
  membership_tier: string;
  has_cpf: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: string;
}

export interface MeResponse {
  user: User;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  city_id?: number | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type OAuthProvider = "google" | "apple";

export interface OAuthRedirectResponse {
  provider: OAuthProvider;
  authorization_url: string;
}

export interface CompanionProfile {
  id: string;
  user_id: string;
  name: string;
  relationship_label: string | null;
  birth_date: string | null;
  anniversary_date: string | null;
  dietary_restrictions: string[];
  drink_preferences: string[];
  ambience_preferences: string[];
  created_at: string | null;
  updated_at: string | null;
}

export interface CompanionPayload {
  name: string;
  relationship_label?: string | null;
  birth_date?: string | null;
  anniversary_date?: string | null;
  dietary_restrictions?: string[];
  drink_preferences?: string[];
  ambience_preferences?: string[];
}

export interface ApiResourceResponse<T> {
  data: T;
}

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}
