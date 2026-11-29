import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  determineDominantPollutant,
  getEnvironmentData,
  FALLBACK_DELHI_DATA,
} from "./client";
import { aqiDataCache } from "./cache";

describe("AQI Client", () => {
  beforeEach(() => {
    aqiDataCache.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("determineDominantPollutant", () => {
    it("identifies pm2_5 when particulate ratio is highest", () => {
      // pm2.5 = 120 (ratio 120/15 = 8), pm10 = 90 (ratio 90/45 = 2)
      const dominant = determineDominantPollutant(120, 90, 20, 15);
      expect(dominant).toBe("pm2_5");
    });

    it("identifies no2 when no2 ratio is highest", () => {
      // no2 = 100 (ratio 100/25 = 4), pm2.5 = 30 (ratio 30/15 = 2)
      const dominant = determineDominantPollutant(30, 40, 100, 10);
      expect(dominant).toBe("no2");
    });

    it("identifies o3 when ozone ratio is highest", () => {
      const dominant = determineDominantPollutant(15, 20, 10, 250);
      expect(dominant).toBe("o3");
    });
  });

  describe("getEnvironmentData", () => {
    it("returns parsed environment data from mocked APIs", async () => {
      const mockAqiResponse = {
        timezone: "Asia/Kolkata",
        current: {
          us_aqi: 220,
          pm2_5: 175.2,
          pm10: 260.4,
          nitrogen_dioxide: 45.1,
          ozone: 18.2,
        },
        hourly: {
          time: ["2026-11-27T00:00", "2026-11-27T01:00"],
          us_aqi: [220, 240],
          pm2_5: [175, 190],
          pm10: [260, 280],
        },
      };

      const mockWeatherResponse = {
        current: {
          temperature_2m: 18.5,
          relative_humidity_2m: 72,
          wind_speed_10m: 4.2,
          weather_code: 71,
        },
        hourly: {
          temperature_2m: [18.5, 17.8],
          wind_speed_10m: [4.2, 3.8],
        },
      };

      vi.spyOn(global, "fetch").mockImplementation((url) => {
        const urlStr = String(url);
        if (urlStr.includes("air-quality")) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockAqiResponse),
          } as Response);
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockWeatherResponse),
        } as Response);
      });

      const data = await getEnvironmentData(28.61, 77.21, "Delhi", "India");
      expect(data.city).toBe("Delhi");
      expect(data.pollutants.us_aqi).toBe(220);
      expect(data.weather.temperature).toBe(18.5);
      expect(data.weather.isStagnant).toBe(true); // 4.2 < 5 km/h
      expect(data.hourly.length).toBeGreaterThan(0);
    });

    it("falls back to resilient fallback data on network failure without throwing", async () => {
      vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network connection failed"));

      const data = await getEnvironmentData(28.61, 77.21, "Delhi", "India");
      expect(data.city).toBe("Delhi");
      expect(data.pollutants.us_aqi).toBe(FALLBACK_DELHI_DATA.pollutants.us_aqi);
      expect(data.hourly.length).toBe(24);
    });

    it("computes local start hour accurately across IST (+19800s), UTC (0s), and negative (-18000s) timezones", async () => {
      vi.useFakeTimers();
      // Fixed UTC time: 2026-11-29T12:30:00Z
      // IST (+5:30 = +19800s) -> 18:00 local
      // UTC (0s)              -> 12:00 local
      // EST (-5:00 = -18000s) -> 07:00 local
      vi.setSystemTime(new Date("2026-11-29T12:30:00Z"));

      const hours = Array.from({ length: 24 }, (_, h) => `2026-11-29T${String(h).padStart(2, "0")}:00`);
      const aqis = Array.from({ length: 24 }, (_, h) => 100 + h);

      const mockForOffset = (offsetSeconds: number) => {
        vi.spyOn(global, "fetch").mockImplementation((url) => {
          const urlStr = String(url);
          if (urlStr.includes("air-quality")) {
            return Promise.resolve({
              ok: true,
              status: 200,
              json: () =>
                Promise.resolve({
                  timezone: "auto",
                  utc_offset_seconds: offsetSeconds,
                  current: { us_aqi: 150, pm2_5: 80, pm10: 120, nitrogen_dioxide: 30, ozone: 20 },
                  hourly: { time: hours, us_aqi: aqis, pm2_5: aqis, pm10: aqis },
                }),
            } as Response);
          }
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () =>
              Promise.resolve({
                current: { temperature_2m: 20, relative_humidity_2m: 50, wind_speed_10m: 6, weather_code: 0 },
                hourly: { temperature_2m: Array(24).fill(20), wind_speed_10m: Array(24).fill(6) },
              }),
          } as Response);
        });
      };

      mockForOffset(19800);
      const istData = await getEnvironmentData(28.61, 77.21, "Delhi", "India");
      expect(istData.hourly[0]?.hour).toBe(18);

      aqiDataCache.clear();
      mockForOffset(0);
      const utcData = await getEnvironmentData(51.5, -0.12, "London", "UK");
      expect(utcData.hourly[0]?.hour).toBe(12);

      aqiDataCache.clear();
      mockForOffset(-18000);
      const estData = await getEnvironmentData(40.71, -74.0, "New York", "US");
      expect(estData.hourly[0]?.hour).toBe(7);
    });
  });
});
