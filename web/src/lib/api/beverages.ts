import { apiRequest } from "./client";
import type {
  ApiResourceResponse,
  Beverage,
  BeverageFilters,
} from "./types";

/**
 * List curated beverages from the public catalog with optional category, search, and pairing filters.
 */
export async function listBeverages(
  filters: BeverageFilters = {},
): Promise<Beverage[]> {
  const params = new URLSearchParams();

  if (filters.kind) {
    params.set("kind", filters.kind);
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  const trimmedQuery = filters.q?.trim();
  if (trimmedQuery) {
    params.set("q", trimmedQuery);
  }

  const trimmedPairing = filters.pairing_tag?.trim();
  if (trimmedPairing) {
    params.set("pairing_tag", trimmedPairing);
  }

  const queryString = params.toString();
  const path = queryString ? `/beverages?${queryString}` : "/beverages";

  const response = await apiRequest<ApiResourceResponse<Beverage[]>>(path, {
    method: "GET",
    clearOnUnauthorized: false,
  });

  return response.data;
}

/**
 * Fetch the full sensory tasting sheet for a single curated beverage by slug.
 */
export async function getBeverageBySlug(slug: string): Promise<Beverage> {
  const safeSlug = encodeURIComponent(slug);
  const response = await apiRequest<ApiResourceResponse<Beverage>>(
    `/beverages/${safeSlug}`,
    {
      method: "GET",
      clearOnUnauthorized: false,
    },
  );

  return response.data;
}
