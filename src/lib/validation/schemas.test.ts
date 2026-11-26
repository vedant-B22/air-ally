import { describe, it, expect } from "vitest";
import {
  sanitizeInputText,
  LifestyleProfileSchema,
  GeocodeQuerySchema,
  AdviceRequestSchema,
  ChatRequestSchema,
} from "./schemas";

describe("Input Sanitization", () => {
  it("strips HTML tags and removes control characters", () => {
    const dirty = "<script>alert('pwned')</script>Hello <b>World</b>\u0000";
    const cleaned = sanitizeInputText(dirty);
    expect(cleaned).toBe("alert('pwned')Hello World");
  });

  it("handles empty or non-string input gracefully", () => {
    // @ts-expect-error testing invalid type
    expect(sanitizeInputText(null)).toBe("");
    expect(sanitizeInputText("   ")).toBe("");
  });
});

describe("LifestyleProfileSchema", () => {
  it("validates a default valid profile", () => {
    const profile = {
      household: {
        hasChildren: true,
        hasElderly: false,
        hasPregnant: false,
        hasRespiratory: true,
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
    };

    const parsed = LifestyleProfileSchema.safeParse(profile);
    expect(parsed.success).toBe(true);
  });

  it("fails on invalid commute mode", () => {
    const invalid = {
      household: {
        hasChildren: false,
        hasElderly: false,
        hasPregnant: false,
        hasRespiratory: false,
        hasPets: false,
      },
      commuteMode: "submarine",
      workStyle: "office",
      homeType: "apartment",
      cookingFuel: "lpg",
      budget: "medium",
      exerciseHabits: "indoor",
    };

    const parsed = LifestyleProfileSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });
});

describe("GeocodeQuerySchema", () => {
  it("trims and sanitizes search queries", () => {
    const parsed = GeocodeQuerySchema.safeParse({ q: "  <b>Delhi</b>  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.q).toBe("Delhi");
    }
  });

  it("rejects queries with fewer than 2 characters", () => {
    const parsed = GeocodeQuerySchema.safeParse({ q: "a" });
    expect(parsed.success).toBe(false);
  });
});

describe("ChatRequestSchema", () => {
  it("rejects messages that exceed maximum length limit", () => {
    const longMessage = "a".repeat(400);
    const parsed = ChatRequestSchema.safeParse({
      message: longMessage,
      context: {
        city: "Delhi",
        aqi: 280,
        dominantPollutant: "pm2_5",
        summary: "Severe winter smog",
      },
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts valid chat questions", () => {
    const parsed = ChatRequestSchema.safeParse({
      message: "Is it safe to go for a run right now?",
      context: {
        city: "Delhi",
        aqi: 120,
        dominantPollutant: "pm2_5",
        summary: "Moderate pollution with mild haze",
      },
    });
    expect(parsed.success).toBe(true);
  });
});
