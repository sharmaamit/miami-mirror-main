/**
 * US ZIP code lookup via Zippopotam (free, no API key).
 * https://www.zippopotam.us/
 */

export interface ZipPlace {
  city: string;
  stateAbbreviation: string;
  stateName: string;
}

export type ZipLookupResult =
  | { ok: true; postalCode: string; places: ZipPlace[] }
  | { ok: false; error: string };

interface ZippopotamPlace {
  "place name": string;
  state: string;
  "state abbreviation": string;
}

interface ZippopotamResponse {
  "post code": string;
  places: ZippopotamPlace[];
}

export interface LookupUsZipOptions {
  /** Pass to cancel an in-flight request when the user edits the ZIP again */
  signal?: AbortSignal;
}

/**
 * Look up city and state for a US ZIP code (5 digits).
 * Some ZIPs return multiple place names; all share the same state.
 */
export async function lookupUsZip(
  zip: string,
  options?: LookupUsZipOptions
): Promise<ZipLookupResult> {
  const cleaned = zip.replace(/\D/g, "").slice(0, 5);
  if (cleaned.length !== 5) {
    return { ok: false, error: "Enter a 5-digit ZIP code" };
  }

  try {
    const res = await fetch(`https://api.zippopotam.us/us/${cleaned}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: options?.signal,
    });

    if (res.status === 404) {
      return { ok: false, error: "ZIP code not found" };
    }

    if (!res.ok) {
      return { ok: false, error: "Unable to look up ZIP code. Try again." };
    }

    const data = (await res.json()) as ZippopotamResponse;
    const places: ZipPlace[] = (data.places ?? []).map((p) => ({
      city: p["place name"],
      stateAbbreviation: p["state abbreviation"],
      stateName: p.state,
    }));

    if (places.length === 0) {
      return { ok: false, error: "No location data for this ZIP code" };
    }

    return {
      ok: true,
      postalCode: data["post code"] ?? cleaned,
      places,
    };
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") {
      return { ok: false, error: "Cancelled" };
    }
    return { ok: false, error: "Network error while looking up ZIP" };
  }
}
