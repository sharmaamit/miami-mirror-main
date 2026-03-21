/**
 * US address suggestions via Photon (Komoot) — OpenStreetMap data, CORS-friendly.
 * https://photon.komoot.io/
 */

import { stateCodeFromPhotonProperties } from "@/utils/usStateNames";

export interface AddressSuggestion {
  id: string;
  label: string;
  streetAddress: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
}

interface PhotonProperties {
  osm_type?: string;
  osm_id?: number;
  housenumber?: string;
  street?: string;
  name?: string;
  postcode?: string;
  city?: string;
  locality?: string;
  town?: string;
  district?: string;
  state?: string;
  statecode?: string;
  countrycode?: string;
}

interface PhotonFeature {
  properties?: PhotonProperties;
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

function buildStreetLine(p: PhotonProperties): string {
  const line = [p.housenumber, p.street].filter(Boolean).join(" ").trim();
  if (line) return line;
  if (p.street?.trim()) return p.street.trim();
  if (p.name?.trim()) return p.name.trim();
  return "";
}

function featureToSuggestion(f: PhotonFeature, index: number): AddressSuggestion | null {
  const p = f.properties;
  if (!p) return null;
  if (String(p.countrycode || "").toLowerCase() !== "us") return null;

  const state = stateCodeFromPhotonProperties(p);
  if (!state) return null;

  const rawZip = String(p.postcode || "")
    .replace(/\D/g, "")
    .slice(0, 5);
  if (!rawZip || rawZip.length !== 5) return null;

  const city = (p.city || p.locality || p.town || p.district || "").trim();
  if (!city) return null;

  const streetAddress = buildStreetLine(p);
  if (!streetAddress) return null;

  const label = `${streetAddress} — ${city}, ${state} ${rawZip}`;
  const id = `${p.osm_type ?? "x"}-${p.osm_id ?? index}-${rawZip}-${streetAddress.slice(0, 24)}`;

  return {
    id,
    label,
    streetAddress,
    city,
    state,
    zipCode: rawZip,
  };
}

/**
 * Returns ranked US address suggestions as the user types (min ~3 characters).
 */
export async function searchUsAddressSuggestions(
  query: string,
  options?: { signal?: AbortSignal }
): Promise<AddressSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(`${q}, USA`)}&limit=12&lang=en`;

  try {
    const res = await fetch(url, {
      method: "GET",
      signal: options?.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as PhotonResponse;
    const features = data.features ?? [];
    const out: AddressSuggestion[] = [];
    const seen = new Set<string>();

    for (let i = 0; i < features.length; i++) {
      const sug = featureToSuggestion(features[i], i);
      if (!sug) continue;
      if (seen.has(sug.id)) continue;
      seen.add(sug.id);
      out.push(sug);
      if (out.length >= 8) break;
    }
    return out;
  } catch {
    return [];
  }
}
