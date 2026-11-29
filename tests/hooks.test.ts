import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAirQuality } from "@/hooks/useAirQuality";
import { useProfile } from "@/hooks/useProfile";
import { useExposureScore } from "@/hooks/useExposureScore";
import { DEFAULT_PROFILE, SAMPLE_DEMO_ENV, SAMPLE_DEMO_PROFILE } from "@/constants/demo";
import { STORAGE_KEYS } from "@/constants/storage";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";

describe("Custom Hooks", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("useAirQuality", () => {
    it("initializes with FALLBACK_DELHI_DATA and toggles demo mode", () => {
      const { result } = renderHook(() => useAirQuality());
      expect(result.current.envData.city).toBe("Delhi");
      expect(result.current.isDemoMode).toBe(false);

      act(() => result.current.activateDemoMode());
      expect(result.current.isDemoMode).toBe(true);
      expect(result.current.envData.pollutants.us_aqi).toBe(SAMPLE_DEMO_ENV.pollutants.us_aqi);

      act(() => result.current.deactivateDemoMode());
      expect(result.current.isDemoMode).toBe(false);
      expect(result.current.envData.pollutants.us_aqi).toBe(FALLBACK_DELHI_DATA.pollutants.us_aqi);
    });

    it("fetches location AQI and handles fetch failures gracefully", async () => {
      const mockData = { ...FALLBACK_DELHI_DATA, city: "Mumbai" };
      vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      } as Response);

      const { result } = renderHook(() => useAirQuality());
      let fetched: unknown;
      await act(async () => {
        fetched = await result.current.fetchLocationAqi({
          name: "Mumbai",
          lat: 19.076,
          lon: 72.8777,
          country: "India",
        });
      });

      expect(fetched).toEqual(mockData);
      expect(result.current.envData.city).toBe("Mumbai");
      expect(result.current.error).toBeNull();

      // Simulate API error
      vi.spyOn(global, "fetch").mockResolvedValueOnce({ ok: false, status: 500 } as Response);
      await act(async () => {
        fetched = await result.current.fetchLocationAqi({
          name: "Pune",
          lat: 18.52,
          lon: 73.85,
          country: "India",
        });
      });
      expect(fetched).toBeNull();
      expect(result.current.error).toContain("resilient baseline");
    });
  });

  describe("useProfile", () => {
    it("handles corrupted localStorage gracefully and falls back to DEFAULT_PROFILE", () => {
      localStorage.setItem(STORAGE_KEYS.PROFILE, "{invalid-json");
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const { result } = renderHook(() => useProfile());
      expect(result.current.profile).toEqual(DEFAULT_PROFILE);
      expect(warnSpy).toHaveBeenCalled();
    });

    it("handles unavailable localStorage on write/clear without throwing", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("SecurityError");
      });
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
      vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
        throw new Error("SecurityError");
      });
      vi.spyOn(console, "warn").mockImplementation(() => {});

      const { result } = renderHook(() => useProfile());
      act(() => result.current.updateProfile(SAMPLE_DEMO_PROFILE));
      expect(result.current.profile).toEqual(SAMPLE_DEMO_PROFILE);

      act(() => result.current.clearSavedProfile());
      expect(result.current.profile).toEqual(DEFAULT_PROFILE);
    });

    it("persists updates, loads demo profile, resets, and clears saved data", () => {
      const { result } = renderHook(() => useProfile());
      act(() => result.current.updateProfile(SAMPLE_DEMO_PROFILE));
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE) || "{}")).toEqual(SAMPLE_DEMO_PROFILE);

      act(() => result.current.resetProfile());
      expect(result.current.profile).toEqual(DEFAULT_PROFILE);

      act(() => result.current.loadDemoProfile());
      expect(result.current.profile).toEqual(SAMPLE_DEMO_PROFILE);

      act(() => result.current.clearSavedProfile());
      expect(localStorage.getItem(STORAGE_KEYS.PROFILE)).toBeNull();
      expect(result.current.profile).toEqual(DEFAULT_PROFILE);
    });
  });

  describe("useExposureScore", () => {
    it("handles corrupted localStorage, toggles actions, and clears saved actions", () => {
      localStorage.setItem(STORAGE_KEYS.COMMITTED_ACTIONS, "not-json");
      vi.spyOn(console, "warn").mockImplementation(() => {});

      const { result } = renderHook(() => useExposureScore());
      expect(result.current.committedActions).toEqual(["action-n95-mask", "action-wet-mopping"]);

      act(() => result.current.toggleAction("action-n95-mask"));
      expect(result.current.committedActions).toEqual(["action-wet-mopping"]);

      act(() => result.current.toggleAction("action-diy-corsi-box"));
      expect(result.current.committedActions).toContain("action-diy-corsi-box");

      act(() => result.current.clearSavedActions());
      expect(result.current.committedActions).toEqual([]);
      expect(localStorage.getItem(STORAGE_KEYS.COMMITTED_ACTIONS)).toBeNull();

      act(() => result.current.resetActions());
      expect(result.current.committedActions).toEqual(["action-n95-mask", "action-wet-mopping"]);
    });
  });
});
