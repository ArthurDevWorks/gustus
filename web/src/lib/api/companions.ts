import { apiRequest } from "./client";
import type {
  ApiResourceResponse,
  CompanionPayload,
  CompanionProfile,
} from "./types";

/**
 * List all companion profiles owned by the authenticated user.
 */
export async function listCompanions(): Promise<CompanionProfile[]> {
  const response = await apiRequest<ApiResourceResponse<CompanionProfile[]>>(
    "/companions",
    {
      method: "GET",
    },
  );

  return response.data;
}

/**
 * Create a new companion profile for the authenticated user.
 */
export async function createCompanion(
  payload: CompanionPayload,
): Promise<CompanionProfile> {
  const response = await apiRequest<ApiResourceResponse<CompanionProfile>>(
    "/companions",
    {
      method: "POST",
      body: payload,
    },
  );

  return response.data;
}

/**
 * Update an existing companion profile owned by the authenticated user.
 */
export async function updateCompanion(
  id: string,
  payload: Partial<CompanionPayload>,
): Promise<CompanionProfile> {
  const response = await apiRequest<ApiResourceResponse<CompanionProfile>>(
    `/companions/${id}`,
    {
      method: "PUT",
      body: payload,
    },
  );

  return response.data;
}

/**
 * Delete a companion profile owned by the authenticated user.
 */
export async function deleteCompanion(id: string): Promise<void> {
  await apiRequest<void>(`/companions/${id}`, {
    method: "DELETE",
  });
}
