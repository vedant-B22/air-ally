import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { generateCleanAirPlan, answerAirQualityQuery } from "./service";
import { CurrentEnvironmentData, LifestyleProfile } from "@/types";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";

// Mock @google/generative-ai
vi.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: vi.fn().mockResolvedValue({
          response: {
            text: () =>
              JSON.stringify({
                summary: "Ai generated personalized clean air plan for your family.",
                routine: [
                  {
                    timeBlock: "morning",
                    headline: "Stay shielded",
                    actions: ["Wear N95 mask"],
                    commuteGuidance: "Take metro",
                  },
                  {
                    timeBlock: "afternoon",
                    headline: "Damp mop",
                    actions: ["Clean surfaces"],
                    commuteGuidance: "Avoid peak hours",
                  },
                  {
                    timeBlock: "evening",
                    headline: "Bedroom filter",
                    actions: ["Run purifier"],
                    commuteGuidance: "Keep windows shut",
                  },
                ],
                indoorHacks: [
                  {
                    title: "Wet Mop",
                    cost: "free",
                    effectiveness: "high",
                    description: "Captures particulate dust",
                    scientificTruth: "Binds micro particles in water",
                  },
                ],
                sustainableAlternatives: [
                  {
                    domain: "commute",
                    title: "Metro Transit",
                    action: "Switch to metro",
                    co2SavedPerWeek: "3kg",
                    exposureBenefit: "Avoids direct tailpipe plumes",
                  },
                ],
                communityAction: "Report burning",
              }),
          },
        }),
      }),
    })),
  };
});

describe("Gemini Service", () => {
  const originalEnv = process.env;

  const mockEnvData: CurrentEnvironmentData = {
    city: "Delhi",
    country: "India",
    latitude: 28.61,
    longitude: 77.21,
    timezone: "Asia/Kolkata",
    timestamp: new Date().toISOString(),
    pollutants: {
      us_aqi: 280,
      pm2_5: 230,
      pm10: 340,
      no2: 50,
      o3: 20,
      dominantPollutant: "pm2_5",
    },
    weather: {
      temperature: 18,
      humidity: 75,
      windSpeed: 3.5,
      weatherCode: 71,
      isStagnant: true,
    },
    hourly: [],
    bestOutdoorHours: [],
    worstOutdoorHours: [],
  };

  const mockProfile: LifestyleProfile = {
    household: {
      hasChildren: true,
      hasElderly: false,
      hasPregnant: false,
      hasRespiratory: true,
      hasPets: false,
    },
    commuteMode: "two_wheeler",
    workStyle: "office",
    homeType: "apartment",
    hasWindowsSealed: false,
    hasAC: true,
    hasPurifier: false,
    cookingFuel: "lpg",
    budget: "low",
    exerciseHabits: "outdoor_regular",
  };

  const engineResult = runDecisionEngine({
    pollutants: mockEnvData.pollutants,
    weather: mockEnvData.weather,
    profile: mockProfile,
  });

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  it("returns fallback deterministic plan when GEMINI_API_KEY is not set", async () => {
    delete process.env.GEMINI_API_KEY;

    const plan = await generateCleanAirPlan(mockEnvData, mockProfile, engineResult);
    expect(plan.isAiGenerated).toBe(false);
    expect(plan.routine.length).toBe(3);
    expect(plan.indoorHacks.length).toBeGreaterThan(0);
    expect(plan.summary).toContain("Delhi");
  });

  it("returns AI generated plan when GEMINI_API_KEY is present and model returns valid JSON", async () => {
    process.env.GEMINI_API_KEY = "test_key_abc123";

    const plan = await generateCleanAirPlan(mockEnvData, mockProfile, engineResult);
    expect(plan.isAiGenerated).toBe(true);
    expect(plan.summary).toContain("Ai generated");
    expect(plan.routine[0]?.timeBlock).toBe("morning");
  });

  it("handles chat queries with contextual disclaimer when offline", async () => {
    delete process.env.GEMINI_API_KEY;

    const response = await answerAirQualityQuery("Can I take my toddler to the park?", {
      city: "Delhi",
      aqi: 290,
      dominantPollutant: "pm2_5",
      summary: "Severe winter smog",
    });

    expect(response.disclaimer).toContain("not personal medical advice");
    expect(response.reply).toContain("Delhi");
  });

  it("handles chat queries with AI model when GEMINI_API_KEY is configured", async () => {
    process.env.GEMINI_API_KEY = "test_key_abc123";

    const response = await answerAirQualityQuery("Can I open windows right now?", {
      city: "Delhi",
      aqi: 280,
      dominantPollutant: "pm2_5",
      summary: "High pollution",
    });

    expect(response.disclaimer).toContain("not personal medical advice");
    expect(response.reply.length).toBeGreaterThan(0);
  });
});
