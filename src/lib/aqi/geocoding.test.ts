import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchLocations } from "./geocoding";

describe("searchLocations", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns empty array for queries shorter than 2 chars", async () => {
    const results = await searchLocations("a");
    expect(results).toEqual([]);
  });

  it("returns parsed locations from geocoding API", async () => {
    const mockResponse = {
      results: [
        {
          id: 123,
          name: "New Delhi",
          latitude: 28.6139,
          longitude: 77.209,
          country: "India",
          admin1: "Delhi",
        },
      ],
    };

    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockResponse),
    } as Response);

    const locations = await searchLocations("New Delhi");
    expect(locations.length).toBe(1);
    expect(locations[0]?.name).toBe("New Delhi");
    expect(locations[0]?.latitude).toBe(28.6139);
  });

  it("falls back to popular cities on network error", async () => {
    vi.spyOn(global, "fetch").mockRejectedValueOnce(new Error("DNS lookup failure"));

    const locations = await searchLocations("Delhi");
    expect(locations.length).toBeGreaterThan(0);
    expect(locations.some((l) => l.name.toLowerCase().includes("delhi"))).toBe(true);
  });
});
