import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as aqiHandler } from "@/app/api/aqi/route";
import { GET as geocodeHandler } from "@/app/api/geocode/route";
import { POST as adviceHandler } from "@/app/api/advice/route";
import { POST as chatHandler } from "@/app/api/chat/route";
import { NextRequest } from "next/server";
import { publicApiRateLimiter, aiRateLimiter } from "@/lib/security/rateLimiter";

function createNextRequest(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API Routes", () => {
  beforeEach(() => {
    publicApiRateLimiter.reset();
    aiRateLimiter.reset();
    vi.restoreAllMocks();
  });

  describe("GET /api/aqi", () => {
    it("returns 200 with air quality data for valid coordinates", async () => {
      const req = createNextRequest("/api/aqi?lat=28.61&lon=77.20&city=Delhi&country=India");
      const res = await aqiHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.city).toBe("Delhi");
      expect(json.pollutants).toBeDefined();
    });

    it("returns 400 when invalid coordinates are passed", async () => {
      const req = createNextRequest("/api/aqi?lat=999&lon=77.20");
      const res = await aqiHandler(req);
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/geocode", () => {
    it("returns 400 for queries shorter than 2 characters", async () => {
      const req = createNextRequest("/api/geocode?q=a");
      const res = await geocodeHandler(req);
      expect(res.status).toBe(400);
    });

    it("returns 200 with matching locations", async () => {
      const req = createNextRequest("/api/geocode?q=Delhi");
      const res = await geocodeHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(Array.isArray(json.locations)).toBe(true);
    });
  });

  describe("POST /api/advice", () => {
    const validPayload = {
      profile: {
        household: {
          hasChildren: true,
          hasElderly: false,
          hasPregnant: false,
          hasRespiratory: false,
          hasPets: false,
        },
        commuteMode: "metro",
        workStyle: "office",
        homeType: "apartment",
        hasWindowsSealed: false,
        hasAC: true,
        hasPurifier: false,
        cookingFuel: "lpg",
        budget: "medium",
        exerciseHabits: "indoor",
      },
      city: "Delhi",
      aqi: 250,
      pm2_5: 200,
      pm10: 300,
      dominantPollutant: "pm2_5",
      temperature: 18,
      windSpeed: 4,
      humidity: 70,
      isStagnant: true,
    };

    it("returns 200 with plan and engineResult", async () => {
      const req = createNextRequest("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validPayload),
      });

      const res = await adviceHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.plan).toBeDefined();
      expect(json.engineResult).toBeDefined();
      expect(json.engineResult.riskLevel).toBeDefined();
    });

    it("returns 400 on malformed input data", async () => {
      const req = createNextRequest("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bad: "data" }),
      });

      const res = await adviceHandler(req);
      expect(res.status).toBe(400);
    });

    it("returns 415 when Content-Type is not application/json", async () => {
      const req = createNextRequest("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: "plain text",
      });

      const res = await adviceHandler(req);
      expect(res.status).toBe(415);
    });

    it("returns 413 when payload exceeds maximum allowed size", async () => {
      const req = createNextRequest("/api/advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "70000",
        },
        body: JSON.stringify(validPayload),
      });

      const res = await adviceHandler(req);
      expect(res.status).toBe(413);
    });
  });

  describe("POST /api/chat", () => {
    it("returns 200 with grounded reply", async () => {
      const req = createNextRequest("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Can my toddler play in the park right now?",
          context: {
            city: "Delhi",
            aqi: 280,
            dominantPollutant: "pm2_5",
            summary: "Severe winter smog",
          },
        }),
      });

      const res = await chatHandler(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.reply).toBeDefined();
      expect(json.disclaimer).toBeDefined();
    });

    it("returns 415 when Content-Type is not application/json", async () => {
      const req = createNextRequest("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: "hello",
      });

      const res = await chatHandler(req);
      expect(res.status).toBe(415);
    });

    it("returns 413 when payload exceeds limit", async () => {
      const req = createNextRequest("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "40000",
        },
        body: JSON.stringify({ message: "test" }),
      });

      const res = await chatHandler(req);
      expect(res.status).toBe(413);
    });
  });
});
