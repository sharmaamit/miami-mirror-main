/**
 * Validation utilities for form fields
 */

import { lookupUsZip } from "@/services/zipLookup";

/**
 * Format phone number to (XXX) XXX-XXXX format
 */
export const formatPhoneNumber = (value: string): string => {
  // Remove all non-digit characters
  const digits = value.replace(/\D/g, '');
  
  // Limit to 10 digits
  const limited = digits.slice(0, 10);
  
  // Format based on length
  if (limited.length === 0) return '';
  if (limited.length <= 3) return `(${limited}`;
  if (limited.length <= 6) return `(${limited.slice(0, 3)}) ${limited.slice(3)}`;
  return `(${limited.slice(0, 3)}) ${limited.slice(3, 6)}-${limited.slice(6)}`;
};

/**
 * Validate phone number format
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10;
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate zip code format (5 digits)
 */
export const isValidZipCode = (zip: string): boolean => {
  const zipRegex = /^\d{5}$/;
  return zipRegex.test(zip);
};

/**
 * Address validation result interface
 */
export interface AddressValidationResult {
  isValid: boolean;
  suggestedAddress?: {
    streetAddress: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
  };
  message?: string;
}

function normalizeToken(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function cityStateMatchesZipPlaces(
  places: { city: string; stateAbbreviation: string }[],
  city: string,
  state: string
): boolean {
  const c = normalizeToken(city);
  return places.some(
    (p) => p.stateAbbreviation === state && normalizeToken(p.city) === c
  );
}

/**
 * Validates US address: ZIP must exist; city + state must match ZIP data (Zippopotam).
 * Optionally uses Photon (OpenStreetMap) to suggest a standardized street line when it differs.
 */
export const validateAddress = async (
  streetAddress: string,
  addressLine2: string,
  city: string,
  state: string,
  zipCode: string
): Promise<AddressValidationResult> => {
  if (!streetAddress || !city || !state || !zipCode) {
    return {
      isValid: false,
      message: "Please fill in all required address fields",
    };
  }

  if (!isValidZipCode(zipCode)) {
    return {
      isValid: false,
      message: "Invalid zip code format",
    };
  }

  const zipResult = await lookupUsZip(zipCode);
  if (!zipResult.ok) {
    return {
      isValid: false,
      message: zipResult.error,
    };
  }

  const { places } = zipResult;
  if (!cityStateMatchesZipPlaces(places, city, state)) {
    const first = places[0];
    return {
      isValid: false,
      message: "City and state do not match this ZIP code",
      suggestedAddress: {
        streetAddress,
        addressLine2,
        city: first.city,
        state: first.stateAbbreviation,
        zipCode,
      },
    };
  }

  try {
    const query = [streetAddress, addressLine2, city, state, zipCode, "USA"]
      .filter(Boolean)
      .join(", ");
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1&lang=en`
    );
    if (res.ok) {
      const data = (await res.json()) as {
        features?: Array<{
          properties?: {
            housenumber?: string;
            street?: string;
            postcode?: string;
          };
        }>;
      };
      const props = data.features?.[0]?.properties;
      if (props?.housenumber && props?.street) {
        const pc = String(props.postcode ?? "")
          .replace(/\D/g, "")
          .slice(0, 5);
        if (pc === zipCode) {
          const line = `${props.housenumber} ${props.street}`.trim();
          if (line && normalizeToken(line) !== normalizeToken(streetAddress)) {
            return {
              isValid: false,
              message: "We found a suggested address that may be more accurate",
              suggestedAddress: {
                streetAddress: line,
                addressLine2,
                city,
                state,
                zipCode,
              },
            };
          }
        }
      }
    }
  } catch {
    // Geocode optional; ZIP + city/state already verified
  }

  return { isValid: true };
};

/**
 * Validate city name against state
 * This is a basic check - for production, use a comprehensive city/state database
 */
export const validateCityState = (city: string, state: string): { isValid: boolean; message?: string } => {
  if (!city || !state) {
    return { isValid: false, message: 'City and state are required' };
  }

  // Basic validation - in production, use a comprehensive database
  // For now, just check that city is not empty and state is valid
  const validStates = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'];

  if (!validStates.includes(state)) {
    return { isValid: false, message: 'Invalid state' };
  }

  return { isValid: true };
};

/**
 * Validate bank account number
 * Bank account numbers typically range from 8-17 digits
 * Most US banks use 9-12 digits, but some can be longer
 * This validates format only, not actual account validity
 */
export const isValidBankAccountNumber = (accountNumber: string): boolean => {
  if (!accountNumber || accountNumber.trim() === '') {
    return false;
  }
  
  // Remove spaces, dashes, and other formatting characters
  const cleaned = accountNumber.replace(/[\s\-]/g, '');
  
  // Check if it's all digits
  if (!/^\d+$/.test(cleaned)) {
    return false;
  }
  
  // Most bank account numbers are between 8-17 digits
  // Some banks may have shorter or longer, but this is a reasonable range
  const length = cleaned.length;
  return length >= 8 && length <= 17;
};
