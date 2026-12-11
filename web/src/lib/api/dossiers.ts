import { apiRequest } from "./client";
import type {
  ApiResourceResponse,
  CreateDossierPayload,
  Dossier,
  RegionItem,
} from "./types";

/**
 * Generate and persist a new dining dossier (home, out, or both) for the authenticated user.
 */
export async function createDossier(
  payload: CreateDossierPayload,
): Promise<Dossier> {
  const response = await apiRequest<ApiResourceResponse<Dossier>>("/dossiers", {
    method: "POST",
    body: payload,
  });

  return response.data;
}

/**
 * List recent dossiers owned by the authenticated user.
 */
export async function listDossiers(): Promise<Dossier[]> {
  const response = await apiRequest<ApiResourceResponse<Dossier[]>>(
    "/dossiers",
    {
      method: "GET",
    },
  );

  return response.data;
}

/**
 * Fetch a specific dossier owned by the authenticated user.
 */
export async function getDossierById(id: string): Promise<Dossier> {
  const safeId = encodeURIComponent(id);
  const response = await apiRequest<ApiResourceResponse<Dossier>>(
    `/dossiers/${safeId}`,
    {
      method: "GET",
    },
  );

  return response.data;
}

/**
 * List active geographic regions for the current city without hardcoding region names.
 */
export async function listRegions(): Promise<RegionItem[]> {
  const response = await apiRequest<ApiResourceResponse<RegionItem[]>>(
    "/regions",
    {
      method: "GET",
    },
  );

  return response.data;
}
