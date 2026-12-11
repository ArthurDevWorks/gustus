import { apiRequest } from "./client";
import type { ApiResourceResponse, SignedCollection } from "./types";

/**
 * List signed city collections authored by local curators for the active city.
 */
export async function listCollections(): Promise<SignedCollection[]> {
  const response = await apiRequest<ApiResourceResponse<SignedCollection[]>>(
    "/collections",
    {
      method: "GET",
    },
  );

  return response.data;
}
