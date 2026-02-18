/**
 * Sunbiz Daily API integration for Florida HOA / Condo Association lookup.
 * Requires VITE_SUNBIZ_API_KEY (Sunbiz Daily Unlimited plan).
 * @see https://www.sunbizdaily.com/developers/
 */

const BASE_URL = "https://sunbizdaily.com/api/v1";

export interface SunbizFiling {
  corporation_number: string;
  corporation_name: string;
  filing_type: string;
  filing_type_display: string;
  status: string;
  file_date: string;
  city?: string;
  state?: string;
  zip?: string;
  url?: string;
}

export interface SunbizSearchResponse {
  filings: SunbizFiling[];
  pagination: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

function getApiKey(): string | null {
  const key = import.meta.env.VITE_SUNBIZ_API_KEY as string | undefined;
  return key?.trim() || null;
}

export function isSunbizConfigured(): boolean {
  return !!getApiKey();
}

/**
 * Search Florida corporations (HOAs, condo associations) by city and zip.
 * Filters for names containing "association", "condo", or "hoa".
 */
export async function searchHoaAssociations(params: {
  city: string;
  state?: string;
  zip?: string;
  limit?: number;
}): Promise<SunbizFiling[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Sunbiz API key not configured. Add VITE_SUNBIZ_API_KEY to .env");
  }

  const { city, state = "FL", zip, limit = 25 } = params;
  const cityNorm = city?.trim();
  if (!cityNorm) {
    throw new Error("City is required for HOA lookup");
  }

  // Search terms that typically match condo/HOA associations
  const searchTerms = ["association", "condo", "condominium", "hoa"];
  const seen = new Set<string>();
  const results: SunbizFiling[] = [];

  for (const term of searchTerms) {
    const searchParams = new URLSearchParams({
      city: cityNorm,
      state,
      corporation_name: term,
      per_page: String(Math.min(limit, 25)),
      page: "1",
    });
    if (zip?.trim()) {
      // API supports zip prefix - use first 3 digits for broader match
      searchParams.set("zip", zip.trim().slice(0, 5));
    }

    const res = await fetch(`${BASE_URL}/filings/?${searchParams}`, {
      headers: { "X-API-Key": apiKey },
    });

    if (res.status === 401) {
      throw new Error("Invalid Sunbiz API key");
    }
    if (res.status === 429) {
      throw new Error("Sunbiz API rate limit exceeded. Try again later.");
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error || `Sunbiz API error: ${res.status}`);
    }

    const data: SunbizSearchResponse = await res.json();
    for (const f of data.filings || []) {
      if (!seen.has(f.corporation_number)) {
        seen.add(f.corporation_number);
        results.push(f);
      }
    }
  }

  // Sort by name, limit total
  results.sort((a, b) => a.corporation_name.localeCompare(b.corporation_name));
  return results.slice(0, limit);
}
