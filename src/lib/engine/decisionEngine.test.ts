import { describe, it, expect } from "vitest";
import {
  computeRiskLevel,
  runDecisionEngine,
  calculatePersonalExposureScore,
  DecisionEngineInput,
} from "./decisionEngine";
import { LifestyleProfile, PollutantValues, WeatherValues } from "@/types";

const defaultPollutants: PollutantValues = {
  us_aqi: 280,
  pm2_5: 230,
  pm10: 350,
  no2: 60,
  o3: 20,
  dominantPollutant: "pm2_5",
};

const defaultWeather: WeatherValues = {
  temperature: 18,
  humidity: 75,
  windSpeed: 3.5,
  weatherCode: 71,
  isStagnant: true,
};

const defaultProfile: LifestyleProfile = {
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

describe("computeRiskLevel", () => {
  it("computes critical risk for AQI > 300 regardless of profile", () => {
    const res = computeRiskLevel(350, 0, "metro", "office");
    expect(res.riskLevel).toBe("critical");
    expect(res.riskScore).toBeGreaterThanOrEqual(56);
  });

  it("computes low risk for low AQI and safe profile", () => {
    const res = computeRiskLevel(30, 0, "metro", "office");
    expect(res.riskLevel).toBe("low");
  });

  it("escalates risk level when vulnerable household members or outdoor workers are present", () => {
    const baseRes = computeRiskLevel(120, 0, "metro", "office");
    const vulnerableRes = computeRiskLevel(120, 3, "two_wheeler", "outdoor");
    expect(vulnerableRes.riskScore).toBeGreaterThan(baseRes.riskScore);
  });

  it("handles exact boundary thresholds correctly", () => {
    // AQI <= 50 -> low (with 0 vuln)
    expect(computeRiskLevel(50, 0, "metro", "office").riskLevel).toBe("low");
    // AQI = 51 -> moderate
    expect(computeRiskLevel(51, 0, "metro", "office").riskLevel).toBe("moderate");

    // AQI = 101 -> high
    expect(computeRiskLevel(101, 0, "metro", "office").riskLevel).toBe("high");

    // AQI = 201 -> very_high
    expect(computeRiskLevel(201, 0, "metro", "office").riskLevel).toBe("very_high");

    // AQI = 301 -> critical
    expect(computeRiskLevel(301, 0, "metro", "office").riskLevel).toBe("critical");
  });
});

describe("runDecisionEngine - Rule Branches", () => {
  it("triggers N95 mask action when AQI > 100", () => {
    const input: DecisionEngineInput = {
      pollutants: { ...defaultPollutants, us_aqi: 160 },
      weather: defaultWeather,
      profile: defaultProfile,
    };
    const result = runDecisionEngine(input);
    const n95Action = result.allActions.find((a) => a.id === "action-n95-mask");
    expect(n95Action).toBeDefined();
    expect(n95Action?.impact.exposureReductionPercent).toBe(90);
  });

  it("triggers cancel outdoor play when children are present and AQI > 150", () => {
    const input: DecisionEngineInput = {
      pollutants: { ...defaultPollutants, us_aqi: 180 },
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        household: { ...defaultProfile.household, hasChildren: true },
      },
    };
    const result = runDecisionEngine(input);
    const childAction = result.allActions.find((a) => a.id === "action-cancel-outdoor-play");
    expect(childAction).toBeDefined();
    expect(childAction?.category).toBe("routine");
  });

  it("does NOT cancel outdoor play if no children present", () => {
    const input: DecisionEngineInput = {
      pollutants: { ...defaultPollutants, us_aqi: 180 },
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        household: { ...defaultProfile.household, hasChildren: false },
      },
    };
    const result = runDecisionEngine(input);
    const childAction = result.allActions.find((a) => a.id === "action-cancel-outdoor-play");
    expect(childAction).toBeUndefined();
  });

  it("triggers respiratory/elderly inversion guard when asthma/elderly is present and AQI > 100", () => {
    const input: DecisionEngineInput = {
      pollutants: { ...defaultPollutants, us_aqi: 120 },
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        household: { ...defaultProfile.household, hasRespiratory: true },
      },
    };
    const result = runDecisionEngine(input);
    const respAction = result.allActions.find((a) => a.id === "action-sensitive-inversion-guard");
    expect(respAction).toBeDefined();
  });

  it("triggers outdoor worker protocol when workStyle is outdoor and AQI > 100", () => {
    const input: DecisionEngineInput = {
      pollutants: { ...defaultPollutants, us_aqi: 130 },
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        workStyle: "outdoor",
      },
    };
    const result = runDecisionEngine(input);
    const workerAction = result.allActions.find((a) => a.id === "action-outdoor-worker-protocol");
    expect(workerAction).toBeDefined();
  });

  it("recommends Corsi-Rosenthal box and wet mopping for low budget households without purifier", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        budget: "low",
        hasPurifier: false,
      },
    };
    const result = runDecisionEngine(input);
    const corsiAction = result.allActions.find((a) => a.id === "action-diy-corsi-box");
    const wetMopAction = result.allActions.find((a) => a.id === "action-wet-mopping");
    expect(corsiAction).toBeDefined();
    expect(wetMopAction).toBeDefined();
    expect(corsiAction?.mythBuster?.toLowerCase()).toContain("plants");
  });

  it("recommends True HEPA purifier for medium/high budget households without purifier", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        budget: "high",
        hasPurifier: false,
      },
    };
    const result = runDecisionEngine(input);
    const hepaAction = result.allActions.find((a) => a.id === "action-get-hepa-purifier");
    expect(hepaAction).toBeDefined();
  });

  it("recommends continuous sleep mode when purifier is already owned", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        hasPurifier: true,
      },
    };
    const result = runDecisionEngine(input);
    const optimizeAction = result.allActions.find((a) => a.id === "action-optimize-purifier");
    expect(optimizeAction).toBeDefined();
  });

  it("recommends shifting from open two-wheeler to transit in high AQI", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        commuteMode: "two_wheeler",
      },
    };
    const result = runDecisionEngine(input);
    const commuteAction = result.allActions.find((a) => a.id === "action-commute-metro-shift");
    expect(commuteAction).toBeDefined();
  });

  it("recommends urgent clean cooking transition when using biomass fuel", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        cookingFuel: "biomass",
      },
    };
    const result = runDecisionEngine(input);
    const cookingAction = result.allActions.find((a) => a.id === "action-clean-cooking-shift");
    expect(cookingAction).toBeDefined();
    expect(cookingAction?.title).toContain("biomass");
  });

  it("recommends moving exercise indoors when user usually exercises outdoors in AQI > 100", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        exerciseHabits: "outdoor_regular",
      },
    };
    const result = runDecisionEngine(input);
    const workoutAction = result.allActions.find((a) => a.id === "action-indoor-workout-pivot");
    expect(workoutAction).toBeDefined();
  });

  it("generates tailored rules for pregnancy, pets, independent homes, and sealed windows/AC", () => {
    const input: DecisionEngineInput = {
      pollutants: defaultPollutants,
      weather: defaultWeather,
      profile: {
        ...defaultProfile,
        household: {
          ...defaultProfile.household,
          hasPregnant: true,
          hasPets: true,
        },
        homeType: "independent",
        hasWindowsSealed: true,
        hasAC: true,
      },
    };
    const result = runDecisionEngine(input);
    expect(result.allActions.some((a) => a.id === "action-pregnancy-protection")).toBe(true);
    expect(result.allActions.some((a) => a.id === "action-pet-protection")).toBe(true);
    expect(result.allActions.some((a) => a.id === "action-ground-floor-sealing")).toBe(true);
    expect(result.allActions.some((a) => a.id === "action-ac-recirculation")).toBe(true);
  });
});

describe("calculatePersonalExposureScore", () => {
  const dummyActions = [
    {
      id: "a1",
      category: "routine" as const,
      title: "N95 Mask",
      description: "Test",
      timing: "all_day" as const,
      costTier: "low" as const,
      impact: {
        exposureReductionPercent: 90,
        emissionsAvoidedGramsCo2: 0,
        confidence: "evidence_based" as const,
        source: "CDC",
        mechanism: "Filtration",
      },
      isHighPriority: true,
    },
    {
      id: "a2",
      category: "indoor_hack" as const,
      title: "HEPA Purifier",
      description: "Test",
      timing: "all_day" as const,
      costTier: "medium" as const,
      impact: {
        exposureReductionPercent: 85,
        emissionsAvoidedGramsCo2: 0,
        confidence: "evidence_based" as const,
        source: "EPA",
        mechanism: "CADR",
      },
      isHighPriority: true,
    },
  ];

  it("returns baseline score when no actions are committed", () => {
    expect(calculatePersonalExposureScore(80, [], dummyActions)).toBe(80);
  });

  it("reduces exposure score as actions are toggled on", () => {
    const score1 = calculatePersonalExposureScore(80, ["a1"], dummyActions);
    const score2 = calculatePersonalExposureScore(80, ["a1", "a2"], dummyActions);
    expect(score1).toBeLessThan(80);
    expect(score2).toBeLessThan(score1);
  });

  it("caps maximum reduction so score remains realistic and non-negative", () => {
    const score = calculatePersonalExposureScore(80, ["a1", "a2", "a1", "a2"], dummyActions);
    expect(score).toBeGreaterThanOrEqual(8);
  });
});
