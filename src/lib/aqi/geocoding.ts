import { sanitizeInputText } from "@/lib/validation/schemas";

export interface GeocodedLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  timezone?: string;
}

const POPULAR_CITIES: GeocodedLocation[] = [
  { id: 1, name: "Delhi", country: "India", latitude: 28.6139, longitude: 77.209, admin1: "Delhi" },
  { id: 2, name: "Mumbai", country: "India", latitude: 19.076, longitude: 72.8777, admin1: "Maharashtra" },
  { id: 3, name: "Kolkata", country: "India", latitude: 22.5726, longitude: 88.3639, admin1: "West Bengal" },
  { id: 4, name: "Bengaluru", country: "India", latitude: 12.9716, longitude: 77.5946, admin1: "Karnataka" },
  { id: 5, name: "Lahore", country: "Pakistan", latitude: 31.5204, longitude: 74.3587, admin1: "Punjab" },
  { id: 6, name: "Dhaka", country: "Bangladesh", latitude: 23.8103, longitude: 90.4125, admin1: "Dhaka" },
  { id: 7, name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278, admin1: "England" },
  { id: 8, name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006, admin1: "New York" },
];

/**
 * Searches for locations matching a query using Open-Meteo Geocoding API with fallback.
 */
export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<GeocodedLocation[]> {
  const sanitized = sanitizeInputText(query);
  if (!sanitized || sanitized.length < 2) return [];

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      sanitized
    )}&count=6&language=en&format=json`;

    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Geocoding HTTP error ${res.status}`);
    }

    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return POPULAR_CITIES.filter((c) =>
        c.name.toLowerCase().includes(sanitized.toLowerCase())
      );
    }

    return data.results.map((item: {
      id: number;
      name: string;
      latitude: number;
      longitude: number;
      country?: string;
      admin1?: string;
      timezone?: string;
    }) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country || "",
      admin1: item.admin1,
      timezone: item.timezone,
    }));
  } catch (err) {
    if ((err as Error)?.name === "AbortError") {
      throw err;
    }
    // Return filtered popular cities as offline fallback
    return POPULAR_CITIES.filter((c) =>
      c.name.toLowerCase().includes(sanitized.toLowerCase())
    );
  }
}
